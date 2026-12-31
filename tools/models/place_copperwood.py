"""
Copperwood (task 5.23): a wood of green copper trees with glass fruit, and six great ones
among them, each with a pool before it. The page lights the fruit and the pools, and draws the
lightning (`smallPlaces/CopperShow.ts`).

It stands on the plateau of Thunderhearth: its ground is in `place_thunderhearth.py`, and where
everything stands is in packages/content/src/places/copperwood.ts.
"""

import math

from kit import model
from townsfolk import FRONT, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

GROUP = "islet-copperwood"


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def _limb(m, x, y, z, long, turn, lean, thick, colour):
    """A branch of square bar, bent out of the trunk like a pipe."""
    m.box(thick, long, thick).tilt(z=lean).turn(turn).at(x, y, z).paint(colour)


def _plates(m, x, y, z, r, high, under, top):
    """A crown of beaten sheets: a dark one, and a lighter and smaller one over it, both with corners."""
    m.cylinder(r, high, 7, top=r * 0.82).turn(m.between(0, 50)).at(x, y, z).paint(under)
    m.cylinder(r * 0.8, high * 0.6, 7, top=r * 0.5).turn(m.between(0, 50)).at(x, y + high, z).paint(top)


@here("copper-great", variants=2)
def copper_great(m, v):
    """One of the six: a thick bright trunk with scars in it, four crowns of green sheet, and a rod at the very top. Its fruit is the page's."""
    m.lathe([(0.78, 0), (0.5, 0.35), (0.42, 1.6), (0.36, 3.4), (0.2, 5)], 8).paint("wetCopper")
    for i in range(5):
        a = i * 72 + 20
        m.box(0.24, 0.26, 1.0).tilt(x=8).turn(a).at(0.75 * math.sin(math.radians(a)), 0, 0.75 * math.cos(math.radians(a))).paint("wetCopperDark")
    # Bands where the bark was beaten round, and the scars, one over the other.
    for y in (0.95, 2.0):
        m.cylinder(0.5, 0.1, 8).at(0, y, 0).paint("copperGreen")
    for i, (x, y, long) in enumerate(((0.12, 1.1, 0.7), (-0.14, 1.35, 0.5), (0.02, 0.45, 0.5), (0.2, 0.55, 0.35))):
        m.box(0.07, long, 0.06).tilt(z=14 if i % 2 else -12).at(x, y, 0.42).paint("rustStoneTop")
    for turn, y in ((25, 2.2), (150, 2.5), (265, 2.0)):
        _limb(m, 0, y, 0, 1.7, turn, -52, 0.2, "wetCopperDark")
    sheets = (("bronzeDark", "copperGreen"), ("copperGreen", "verdigris"))[v]
    for x, y, z, r in ((-1.3, 3.0, -0.4, 1.35), (1.35, 3.25, -0.5, 1.3), (0.05, 3.5, 0.75, 1.2), (0, 4.3, -0.3, 1.5)):
        _plates(m, x, y, z, r, 0.42, *sheets)
    # What the three great fruits hang from.
    for x, y, z in ((-1.15, 2.72, 1.25), (0.1, 3.12, 1.65), (1.25, 2.67, 1.15)):
        m.box(0.06, 0.6, 0.06).at(x, y, z).paint("wetCopperDark")
    m.box(0.09, 1.3, 0.09).at(0, 5.2, -0.3).paint("crownGold")
    m.ball(0.17).at(0, 6.5, -0.3).paint("crownGoldLight")


@here("copper-tree", variants=3)
def copper_tree(m, v):
    """A smaller one, of three habits: a parasol, two crowns like a coat stand, and a sapling of coiled wire."""
    if v == 2:
        m.cylinder(0.09, 1.5, 6).paint("wetCopper")
        for i in range(9):
            a = math.radians(i * 55)
            r = 0.42 - i * 0.035
            m.box(0.3, 0.07, 0.1).turn(math.degrees(a)).at(r * math.sin(a), 0.5 + i * 0.13, r * math.cos(a)).paint("verdigris" if i % 2 else "copperGreen")
        m.ball(0.13).at(0, 1.62, 0).paint("glassGreen")
        return
    high = (2.3, 2.7)[v]
    m.cylinder(0.24, high, 7, top=0.13).paint("wetCopper")
    m.cylinder(0.36, 0.2, 7, top=0.22).paint("wetCopperDark")
    if v == 0:
        _plates(m, 0, high - 0.2, 0, 1.25, 0.34, "bronzeDark", "copperGreen")
        spots = ((0.8, 0.5), (-0.7, 0.7), (0.1, 1.0), (-0.9, -0.3))
        low = high - 0.5
    else:
        _limb(m, 0, 1.3, 0, 0.9, 60, -48, 0.12, "wetCopperDark")
        _plates(m, 0.62, 1.8, 0.36, 0.7, 0.26, "bronzeDark", "verdigris")
        _plates(m, -0.1, high - 0.1, -0.1, 0.95, 0.32, "copperGreen", "verdigris")
        spots = ((0.8, 0.85), (-0.6, 0.45), (0.3, 0.75))
        low = 1.55
    for i, (x, z) in enumerate(spots):
        m.box(0.04, 0.3, 0.04).at(x, low + 0.1, z).paint("wetCopperDark")
        m.ball(0.12).scale(1, 1.4, 1).at(x, low + 0.02, z).paint(("glassGreen", "glassPale", "paneAmber", "glassGreen")[i])


@here("copper-lamp")
def copper_lamp(m, v):
    """A lamp grown and not made: a bent stem with one ripe fruit."""
    m.cylinder(0.24, 0.12, 7).paint("wetCopperDark")
    m.box(0.12, 1.3, 0.12).at(0, 0.1, 0).paint("wetCopper")
    m.box(0.1, 0.5, 0.1).tilt(z=-60).at(0, 1.34, 0).paint("wetCopper")
    m.cylinder(0.24, 0.1, 7, top=0.1).at(0.42, 1.44, 0).paint("copperGreen")
    m.ball(0.19).scale(1, 1.3, 1).at(0.42, 1.2, 0).paint("lantern").use("lamp")
    m.light(0.42, 1.2, 0)


@here("copper-bench")
def copper_bench(m, v):
    """The tuner's bench: forks by size along the back, a lamp key, a cushion, and a lid of a piano for a roof over it."""
    for x in (-0.8, 0.8):
        m.box(0.14, 0.44, 0.5).at(x, 0, 0).paint("post")
        m.box(0.1, 1.9, 0.1).at(x, 0, -0.34).paint("post")
    m.box(1.9, 0.1, 0.6).at(0, 0.44, 0).paint("plank")
    m.box(1.9, 0.08, 1.0).tilt(x=10).at(0, 1.9, -0.1).paint("inkIndigo")
    m.box(1.8, 0.03, 0.12).tilt(x=10).at(0, 1.98, 0.3).paint("crownGold")
    m.box(1.7, 0.1, 0.06).at(0, 1.42, -0.32).paint("plankDark")
    for i in range(6):
        x = -0.68 + i * 0.27
        long = 0.62 - i * 0.07
        for side in (-0.05, 0.05):
            m.box(0.04, long * 0.62, 0.04).at(x + side, 1.4 - long, -0.26).paint("moonWhite")
        m.box(0.14, 0.04, 0.04).at(x, 1.4 - long * 0.4, -0.26).paint("moonWhite")
        m.box(0.04, long * 0.4, 0.04).at(x, 1.42 - long * 0.4, -0.26).paint("moonWhite")
    m.box(0.6, 0.1, 0.46).at(-0.4, 0.54, 0.02).paint("paintRed")


@here("copper-shelter")
def copper_shelter(m, v):
    """The careful man's: a very large umbrella of rubber on a post of glass, a deckchair with rubber feet, and a gull on a stick behind."""
    m.cylinder(0.5, 0.16, 9).paint("blackSand")
    m.cylinder(0.08, 2.5, 7).at(0, 0.1, 0).paint("glassPale")
    m.cylinder(1.7, 0.62, 9, top=0.2).at(0, 2.3, 0).paint("clothMustard")
    m.cylinder(1.74, 0.1, 9).at(0, 2.24, 0).paint("bootLeatherDark")
    m.ball(0.12).at(0, 2.94, 0).paint("blackSand")
    for side in (-0.3, 0.3):
        m.box(0.07, 0.9, 0.07).tilt(x=40).at(side - 0.75, 0.05, 0.5).paint("woodPale")
        m.box(0.13, 0.08, 0.13).at(side - 0.75, 0, 0.5).paint("blackSand")
        m.box(0.13, 0.08, 0.13).at(side - 0.75, 0, -0.1).paint("blackSand")
    m.box(0.58, 0.05, 0.9).tilt(x=-26).at(-0.75, 0.3, 0.2).paint("canvasBlue")
    # The gull, looking the other way.
    m.box(0.06, 0.8, 0.06).at(-0.5, 0, -1.4).paint("post")
    m.ball(0.2).scale(0.9, 0.8, 1.4).at(-0.5, 0.95, -1.4).paint("paintWhite")
    m.ball(0.12).at(-0.5, 1.16, -1.62).paint("paintWhite")
    m.box(0.06, 0.05, 0.16).at(-0.5, 1.14, -1.78).paint("clothMustard")


@here("copper-stump")
def copper_stump(m, v):
    """A stump, sawn flat long ago, its rings bright from being touched."""
    m.lathe([(0.72, 0), (0.54, 0.3), (0.5, 0.62)], 9).paint("wetCopper")
    m.cylinder(0.5, 0.06, 9).at(0, 0.6, 0).paint("rustStoneTop")
    m.cylinder(0.36, 0.07, 9).at(0, 0.6, 0).paint("crownGoldLight")
    m.cylinder(0.24, 0.08, 9).at(0, 0.6, 0).paint("rustStoneTop")
    m.cylinder(0.1, 0.09, 7).at(0, 0.6, 0).paint("crownGoldLight")
    m.pyramid(0.2, 0.4, 0.2).at(0.62, 0, 0.3).paint("verdigris")


# --- Its people --------------------------------------------------------------------------


@townsperson("ottoline-pitch")
def ottoline_pitch(m, v):
    """Ottoline Pitch: a long plum coat with a velvet collar, a scarf of piano felt, a fork held up beside her ear."""
    legs(m, "inkIndigo", "bootLeatherDark", leg=0.18)
    body(m, "coatWool", width=0.48, depth=0.3, belt="coatWoolDark")
    m.box(0.52, 0.5, 0.36).at(0, 0.28, 0).paint("coatWool")
    m.box(0.5, 0.14, 0.36).at(0, 1.16, 0).paint("coatWoolDark")
    m.box(0.12, 0.5, 0.05).at(-0.12, 0.72, 0.18).paint("feltRed")
    for y in (0.62, 0.8):
        m.box(0.06, 0.06, 0.03).at(0.1, y, 0.19).paint("crownGold")
    arm(m, -1, "coatWool", "skinTan", width=0.48, forward=12, bend=30)
    hand = arm(m, 1, "coatWool", "skinTan", width=0.48, forward=60, bend=95)
    with hand:
        m.box(0.05, 0.2, 0.05).at(0, -0.3, 0.06).paint("moonWhite")
        m.box(0.18, 0.05, 0.05).at(0, -0.34, 0.06).paint("moonWhite")
        for side in (-0.07, 0.07):
            m.box(0.05, 0.36, 0.05).at(side, -0.7, 0.06).paint("moonWhite")


@head_of("ottoline-pitch")
def ottoline_pitch_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.05)
    hair_cap(m, "hairGrey", height=0.14, back=0.34)
    # Two rolls of hair right over her ears, like the ends of a violin.
    for x in (-0.27, 0.27):
        m.cylinder(0.13, 0.1, 9).tilt(z=90).at(x + 0.05, 0.24, 0).paint("hairGrey")
    m.box(0.3, 0.03, 0.03).at(0, 0.39, FRONT).paint("hairDark")
    m.box(0.12, 0.03, 0.03).at(0, 0.1, FRONT).paint("skinDark")


@townsperson("humphrey-stook")
def humphrey_stook(m, v):
    """Humphrey Stook: all in yellow rubber down to the ground, gloves to the elbow, and a very small red umbrella as well."""
    legs(m, "clothMustard", "blackSand", leg=0.21)
    body(m, "clothMustard", width=0.56, depth=0.36, belt="blackSand")
    m.box(0.64, 0.5, 0.44).at(0, 0.24, 0).paint("clothMustard")
    for y in (0.62, 0.82, 1.02):
        m.box(0.2, 0.05, 0.03).at(0, y, 0.2).paint("blackSand")
    arm(m, -1, "clothMustard", "blackSand", width=0.56, forward=14, bend=30)
    hand = arm(m, 1, "clothMustard", "blackSand", width=0.56, forward=50, bend=112)
    with hand:
        m.box(0.04, 0.8, 0.04).at(0, -0.9, 0.06).paint("woodPale")
        m.cylinder(0.16, 0.22, 7, top=0.42).at(0, -1.04, 0.06).paint("paintRed")


@head_of("humphrey-stook")
def humphrey_stook_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.13)
    beard(m, "hairGinger", 0.1)
    m.box(0.08, 0.1, 0.08).at(0, 0.18, FRONT).paint("blush")
    m.cylinder(0.3, 0.26, 9, top=0.2).at(0, 0.36, 0).paint("clothMustard")
    m.cylinder(0.48, 0.06, 10).at(0, 0.36, -0.06).paint("clothMustard")
    m.cylinder(0.305, 0.06, 9).at(0, 0.41, 0).paint("blackSand")
