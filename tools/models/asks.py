"""
What tasks 5.105 and 5.51 stand up: Nuisance, who wants people to do things; Barnaby Latch, a
doorman with no door; Posthaste the snail ashore, aboard and at home; the date stamp for a
line; and the window that One Root gives, with its six drops of glass.
Data: `nuisance.ts`, `posthaste.ts`, `namelessCards.ts` and `rootWindow.ts` in `packages/content/src`.
"""

import math

from bobbers import bobber
from inside_caves import BARK, BARK_TOP, tube
from inside_quay import here
from kit import model
from pets import LIES, SITS_TOO, STEP_A, STEP_B, rung
from pets import body as pet_body
from pets import head as pet_head
from townsfolk import FRONT, HEAD, arm, body, eyes, head_of, legs, skull, townsperson
from passengers import rider

# --- Nuisance ---------------------------------------------------------------


@model("nuisance", "quests")
def nuisance(m, v):
    """Knee-high, mostly fur and grin, with a door knocker it was never given round its neck."""
    for side in (-1, 1):
        m.box(0.2, 0.1, 0.3).at(side * 0.16, 0, 0.06).paint("canvasRed")
        m.box(0.1, 0.14, 0.12).at(side * 0.16, 0.08, 0).paint("clothPurple")
    # A bell of fur in three skirts, each ragged at its hem.
    for low, wide, high, colour in ((0.16, 0.4, 0.3, "clothPurple"), (0.34, 0.36, 0.28, "finViolet"), (0.52, 0.29, 0.26, "clothPurple")):
        m.lathe([(wide, low), (wide * 0.94, low + high * 0.5), (wide * 0.55, low + high)], 9).paint(colour)
    for i in range(9):
        a = math.tau * i / 9
        m.pyramid(0.12, 0.1, 0.05).tilt(x=180).turn(90 - math.degrees(a)).at(
            0.36 * math.cos(a), 0.19, 0.36 * math.sin(a)
        ).paint("finViolet" if i % 2 else "clothPurple")
    # The face: two eyes of different sizes, and a grin from one side to the other.
    for x, size in ((-0.12, 0.17), (0.13, 0.12)):
        m.box(size, size, 0.05).at(x, 0.52, 0.29).paint("paintWhite")
        m.box(0.06, 0.07, 0.03).at(x + 0.02, 0.54, 0.325).paint("eye")
    m.box(0.36, 0.11, 0.05).at(0, 0.37, 0.33).paint("voidBlack")
    for i in range(4):
        m.box(0.06, 0.06, 0.03).at(-0.125 + i * 0.083, 0.42, 0.35).paint("ivoryLight")
    # Ears like a hare that has slept on one of them.
    m.box(0.1, 0.34, 0.06).tilt(z=10).at(-0.13, 0.74, 0).paint("clothPurple")
    m.box(0.05, 0.24, 0.03).tilt(z=10).at(-0.14, 0.78, 0.035).paint("coralPink")
    m.box(0.1, 0.2, 0.06).tilt(z=-14).at(0.13, 0.74, 0).paint("clothPurple")
    m.box(0.1, 0.2, 0.06).tilt(z=-120).at(0.17, 0.93, 0).paint("clothPurple")
    # Two long arms, up and ready.
    for side in (-1, 1):
        m.box(0.09, 0.36, 0.09).tilt(z=-side * 58).at(side * 0.28, 0.44, 0.04).paint("finViolet")
        m.box(0.15, 0.14, 0.12).at(side * 0.61, 0.6, 0.04).paint("coralPink")
    m.box(0.05, 0.05, 0.05).at(0, 0.29, 0.39).paint("brass")
    for i in range(6):
        a = math.tau * i / 6
        m.box(0.045, 0.045, 0.04).at(0.07 * math.cos(a), 0.2 + 0.07 * math.sin(a), 0.4).paint("sunGold")


# --- Barnaby Latch ----------------------------------------------------------


@townsperson("barnaby-latch")
def barnaby(m, v):
    """In a long red coat with too many buttons, holding a door handle by which there is no door."""
    legs(m, "voidBlack", "bootLeatherDark", leg=0.18)
    body(m, "canvasRed", 0.52, 0.32)
    m.box(0.56, 0.42, 0.36).at(0, 0.3, 0).paint("canvasRed")
    m.box(0.58, 0.05, 0.38).at(0, 0.3, 0).paint("sunGold")
    m.box(0.04, 0.9, 0.02).at(0, 0.34, 0.185).paint("voidBlack")
    for y in (0.5, 0.68, 0.86, 1.04):
        for x in (-0.12, 0.12):
            m.box(0.06, 0.06, 0.04).at(x, y, 0.18).paint("sunGold")
    for x in (-0.27, 0.27):
        m.box(0.2, 0.06, 0.32).at(x, 1.17, 0).paint("sunGold")
    arm(m, 1, "canvasRed", "paintWhite", 0.52, 0.15, forward=6, out=6)
    hand = arm(m, -1, "canvasRed", "paintWhite", 0.52, 0.15, forward=40, bend=46, out=4)
    with hand, m.group() as handle:
        m.box(0.07, 0.24, 0.05).paint("brass")
        m.box(0.2, 0.06, 0.06).at(0.08, 0.15, 0.05).paint("sunGold")
    handle.tilt(x=86).at(0, -0.36, 0.02)


@head_of("barnaby-latch")
def barnaby_head(m, v):
    skull(m, "skinDark")
    eyes(m, y=0.28)
    # A moustache brushed up at both ends, and a hat taller than it need be.
    m.box(0.26, 0.06, 0.05).at(0, 0.12, FRONT + 0.02).paint("hairGrey")
    for x in (-0.16, 0.16):
        m.box(0.06, 0.1, 0.05).at(x, 0.14, FRONT + 0.02).paint("hairGrey")
    for side in (-1, 1):
        m.box(0.05, 0.2, 0.26).at(side * 0.24, 0.16, -0.04).paint("hairGrey")
    m.cylinder(0.33, 0.05, 10).at(0, HEAD - 0.04, 0).paint("voidBlack")
    m.cylinder(0.25, 0.34, 10, top=0.27).at(0, HEAD, 0).paint("voidBlack")
    m.cylinder(0.265, 0.07, 10).at(0, HEAD + 0.02, 0).paint("sunGold")


# --- Posthaste --------------------------------------------------------------

SNAIL, SOLE, SHELL, SHELL_DARK = "skinTan", "ivoryLight", "paneAmber", "crateDark"


def shell(m, size=1.0, y=0.0, z=0.0, flag=True):
    """A shell on its edge with its whorl on both sides; and the flag of an expedition of one."""
    with m.group() as one:
        m.cylinder(0.25, 0.24, 11).tilt(z=90).at(0.12, 0.23, 0).paint(SHELL)
        for side in (-1, 1):
            m.cylinder(0.17, 0.05, 9).tilt(z=-side * 90).at(side * 0.115, 0.24, 0.01).paint(SHELL_DARK)
            m.cylinder(0.1, 0.05, 8).tilt(z=-side * 90).at(side * 0.15, 0.25, 0.02).paint(SHELL)
            m.box(0.03, 0.06, 0.06).at(side * 0.205, 0.22, 0.02).paint(SHELL_DARK)
        if flag:
            m.box(0.035, 0.36, 0.035).at(0, 0.44, -0.08).paint("trunk")
            m.box(0.03, 0.14, 0.2).at(0, 0.65, -0.19).paint("canvasRed")
    one.scale(size).at(0, y, z)


def foot(m, stretch=0.0, bend=0.0, y=0.0):
    """The one foot a snail has, long and low, with its pale sole under it."""
    long = 0.42 + stretch
    m.loft(
        [
            [(bend + x, h, z) for x, h, z in rung(0.03, y, y + 0.04, -long)],
            rung(0.12, y, y + 0.09, -0.22),
            rung(0.14, y, y + 0.13, 0.0),
            rung(0.12, y, y + 0.17, 0.2 + stretch * 0.4),
        ]
    ).paint(SNAIL)
    m.box(0.29, 0.03, 0.46 + stretch).at(0, y, -0.02).paint(SOLE)


@townsperson("posthaste")
def posthaste(m, v):
    """Posthaste as he sees himself: at full speed, his flag up, his bag packed."""
    foot(m)
    m.loft([rung(0.11, 0.08, 0.2, 0.06), rung(0.1, 0.1, 0.3, 0.2)]).paint(SNAIL)
    shell(m, 1.0, 0.07, -0.08)
    m.box(0.1, 0.14, 0.16).at(0.18, 0.05, 0.1).paint("bootLeather")


@head_of("posthaste")
def posthaste_head(m, v):
    """Goggles on the brow, against the wind of his going."""
    m.box(0.22, 0.2, 0.22).at(0, -0.04, 0.2).paint(SNAIL)
    m.box(0.12, 0.035, 0.03).at(0, 0.02, 0.32).paint("eye")
    for side in (-1, 1):
        m.box(0.045, 0.16, 0.045).tilt(z=-side * 14).at(side * 0.06, 0.14, 0.2).paint(SNAIL)
        m.box(0.1, 0.1, 0.1).at(side * 0.1, 0.28, 0.2).paint("paintWhite")
        m.box(0.05, 0.06, 0.03).at(side * 0.1, 0.3, 0.255).paint("eye")
        m.box(0.09, 0.07, 0.04).at(side * 0.055, 0.1, 0.32).paint("lampSky")
    m.box(0.25, 0.04, 0.25).at(0, 0.115, 0.2).paint("bootLeatherDark")
    m.box(0.26, 0.08, 0.1).at(0, -0.08, 0.16).paint("canvasRed")


@rider("posthaste")
def posthaste_aboard(m, v):
    """On a biscuit box, so that he can see where he is taking everybody."""
    m.box(0.5, 0.12, 0.72).at(0, 0, -0.06).paint("canvasBlue")
    m.box(0.52, 0.03, 0.74).at(0, 0.05, -0.06).paint("sunGold")
    foot(m, y=0.12)
    m.loft([rung(0.11, 0.2, 0.32, 0.06), rung(0.1, 0.22, 0.42, 0.2)]).paint(SNAIL)
    shell(m, 1.0, 0.19, -0.08)


@pet_body("snail")
def snail(m, v):
    """The same hero with his boots off. He draws out as he goes, and in again."""
    stretch = {STEP_A: 0.1, STEP_B: -0.04}.get(v, 0.0)
    foot(m, stretch, 0.08 if v == SITS_TOO else 0.0)
    if v != LIES:
        m.loft([rung(0.1, 0.05, 0.15, 0.06), rung(0.08, 0.04, 0.16, 0.22)]).paint(SNAIL)
    shell(m, 0.9, 0.0 if v == LIES else 0.07, -0.06 + stretch * 0.3, flag=False)


@pet_head("snail")
def snail_head(m, v):
    m.box(0.18, 0.15, 0.17).at(0, -0.06, 0.06).paint(SNAIL)
    m.box(0.09, 0.03, 0.03).at(0, -0.02, 0.145).paint("eye")
    for side in (-1, 1):
        high = 0.05 if v else 0.14
        m.box(0.045, high, 0.045).at(side * 0.06, 0.07, 0.06).paint(SNAIL)
        m.box(0.09, 0.09, 0.09).at(side * 0.07, 0.07 + high, 0.06).paint(SNAIL if v else "paintWhite")
        m.box(0.06, 0.03 if v else 0.06, 0.03).at(side * 0.07, 0.09 + high, 0.11).paint("eye")
    m.box(0.21, 0.06, 0.08).at(0, -0.09, 0.02).paint("canvasRed")


# --- The date stamp ---------------------------------------------------------


@bobber("date-stamp")
def date_stamp(m, v):
    """Eugenia Vellum's second best stamp, face down on the water as on a card."""
    m.box(0.36, 0.08, 0.24).at(0, -0.06, 0).paint("canvasRed")
    m.box(0.32, 0.14, 0.2).at(0, 0.02, 0).paint("brass")
    for i in range(4):
        m.box(0.055, 0.1, 0.03).at(-0.1 + i * 0.067, 0.04, 0.1).paint("ivoryLight" if i % 2 else "paintWhite")
        m.box(0.025, 0.06, 0.02).at(-0.1 + i * 0.067, 0.06, 0.115).paint("inkIndigo")
    m.lathe([(0.05, 0.16), (0.04, 0.24), (0.09, 0.32), (0.085, 0.4), (0.03, 0.44)], 8).paint("trunk")


# --- The window of the root -------------------------------------------------

#: The middle of the window, and how far its panes are from it, as `PANE` in AskShow.ts has them.
MIDDLE, ROUND, HOLE = 1.5, 0.56, 0.22


def ring(m, x, y, radius, thick, colour, sides=10, z=0.0):
    """A hoop of root that stands upright and looks to +z."""
    around = [math.tau * i / sides for i in range(sides + 1)]
    tube(m, [(x + math.cos(a) * radius, y + math.sin(a) * radius, z, thick) for a in around], colour, 5)


@here("root-window")
def root_window(m, v):
    """The last end of the one root, come up through the floor and grown into a window with six holes."""
    # Where it comes from: two feet that climb and close over the top.
    for side in (-1, 1):
        tube(
            m,
            [(side * 0.5, -0.05, -0.1, 0.17), (side * 0.74, 0.35, -0.04, 0.14), (side * 0.98, 0.95, 0, 0.12)],
            BARK,
            6,
        )
        tube(m, [(side * 0.62, 0.0, 0.05, 0.08), (side * 0.95, 0.12, 0.2, 0.05), (side * 1.2, 0.0, 0.3, 0.02)], BARK, 5)
    ring(m, 0, MIDDLE, 0.98, 0.12, BARK, 14)
    ring(m, 0, MIDDLE, 0.98, 0.07, BARK_TOP, 14, 0.07)
    ring(m, 0, MIDDLE, 0.24, 0.05, BARK_TOP, 8, 0.02)
    for i in range(6):
        a = math.tau * i / 6
        x, y = math.sin(a), math.cos(a)
        ring(m, x * ROUND, MIDDLE + y * ROUND, HOLE + 0.03, 0.045, BARK, 8)
        # A twig from the middle to the rim between two panes.
        b = a + math.tau / 12
        x, y = math.sin(b), math.cos(b)
        tube(m, [(x * 0.24, MIDDLE + y * 0.24, 0, 0.045), (x * 0.94, MIDDLE + y * 0.94, 0, 0.06)], BARK_TOP, 5)
    # Pale buds along the rim, as wherever it points the way.
    for i in range(7):
        a = math.tau * (i - 3) / 16
        m.cone(0.06, 0.2, 4).tilt(z=-math.degrees(a)).at(
            math.sin(a) * 1.08, MIDDLE + math.cos(a) * 1.08, 0
        ).paint("reedGlow").use("glow")


#: Each drop a shape of its own, as `SHAPES` in words.ts draws them. Corners go round from the top.
DROPS = {
    "candle": ("paneAmber", [(0, 0.22), (0.07, 0.08), (0.12, -0.06), (0.07, -0.18), (-0.07, -0.18), (-0.12, -0.06), (-0.07, 0.08)]),
    "coral": ("paneRose", [(0, 0.08), (0.11, 0.2), (0.2, 0.1), (0.08, -0.04), (0.06, -0.2), (-0.06, -0.2), (-0.08, -0.04), (-0.2, 0.1), (-0.11, 0.2)]),
    "foxfire": ("paneTeal", [(0, 0.2), (0.14, 0.14), (0.2, 0), (0.06, -0.03), (0.06, -0.2), (-0.06, -0.2), (-0.06, -0.03), (-0.2, 0), (-0.14, 0.14)]),
    "rust": ("paintRed", [(0.17, 0.17), (0.17, -0.17), (-0.17, -0.17), (-0.17, 0.17)]),
    "ice": ("glassPale", [(0, 0.22), (0.18, 0), (0, -0.22), (-0.18, 0)]),
    "dusk": ("paneViolet", [(-0.02, 0.2), (-0.04, 0.02), (0.05, -0.08), (0.2, -0.06), (0.1, -0.18), (-0.06, -0.19), (-0.18, -0.08), (-0.19, 0.08)]),
}


def drop(name, colour, outline):
    @here("root-drop-" + name, sits="free")
    def build(m, v):
        m.loft([[(x, y, -0.04) for x, y in reversed(outline)], [(x, y, 0.04) for x, y in reversed(outline)]]).paint(
            colour
        ).use("glow")
        m.box(0.06, 0.06, 0.02).at(-0.03, 0.03, 0.045).paint("sparkWhite")

    return build


for _name, (_colour, _outline) in DROPS.items():
    drop(_name, _colour, _outline)
