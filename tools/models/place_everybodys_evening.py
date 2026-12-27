"""
Everybody's Evening (task 5.18): a round pier of planks on posts, with a small stage under a
shell, a cook's stove, tables, strings of lamps, and eight coloured stones along the rim, each
of which is a part of one tune.

Its outlines are game data in packages/content/src/places/everybodysEvening.json, round the
place's own middle; what stands where is in everybodysEvening.ts beside it.
"""

import json
import math
import os

from insides import slab
from kit import grow, model
from townsfolk import FRONT, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "everybodysEvening.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-everybodys-evening"
LAWN = 0.95
COLOURS = ("paintRed", "paintBlue", "wheat", "clothGreen", "coralOrange", "clothPurple", "lampYellow", "poolTurquoise")


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


@here("isle-everybodys-evening", sits="water")
def isle_everybodys_evening(m, v):
    """The pier: rings of planks round a painted star, a rail of rope at knee height, and posts with weed on them."""
    pier = [tuple(c) for c in SHAPE["pier"]]
    m.land(m.uneven(grow(pier, 2), 6, 0.5), -2.4, -6, 6).paint("seabedDeep")
    slab(m, pier, LAWN - 0.18, 0.5).paint("plankDark")
    for by, colour, y in ((0, "woodPale", 0.0), (-0.55, "plank", 0.03), (-3.2, "plankDark", 0.045), (-3.45, "plank", 0.06), (-6.6, "woodPale", 0.075), (-6.85, "clothTeal", 0.09)):
        slab(m, grow(pier, by), LAWN - 0.04 + y, 0.2).paint(colour)
    # A star in the middle, with eight rays in the colours of the stones.
    for i, colour in enumerate(COLOURS):
        a = (i + 0.5) / 8 * math.tau
        b = math.tau / 16
        r = 3.6
        m.loft([
            [(0, LAWN - 0.1, 0), (r * 0.42 * math.sin(a - b), LAWN - 0.1, r * 0.42 * math.cos(a - b)), (r * math.sin(a), LAWN - 0.1, r * math.cos(a)), (r * 0.42 * math.sin(a + b), LAWN - 0.1, r * 0.42 * math.cos(a + b))],
            [(0, LAWN + 0.08, 0), (r * 0.42 * math.sin(a - b), LAWN + 0.08, r * 0.42 * math.cos(a - b)), (r * math.sin(a), LAWN + 0.08, r * math.cos(a)), (r * 0.42 * math.sin(a + b), LAWN + 0.08, r * 0.42 * math.cos(a + b))],
        ]).paint(colour)
    # Seams between the planks, outwards.
    for i in range(40):
        a = (i + 0.5) / 40 * math.tau
        m.box(0.06, 0.02, 2.3).turn(math.degrees(a)).at(9.5 * math.sin(a), LAWN - 0.01, 9.5 * math.cos(a)).paint("plankDark")
    for i in range(20):
        a = i / 20 * math.tau
        x, z = 11.1 * math.sin(a), 11.1 * math.cos(a)
        m.cylinder(0.24, 4.2, 7).at(x, -3.4, z).paint("post")
        m.cylinder(0.29, 0.6, 7).at(x, -0.35, z).paint("weedDark")
        if z < -9:
            # Backstage: two more posts, and nothing to hold on to.
            m.cylinder(0.24, 4.2, 7).at(x, -3.4, -14.2).paint("post")
        elif abs(x) > 2 or z < 0:
            m.cylinder(0.13, 0.42, 7).at(x, LAWN, z).paint("paintWhite" if i % 2 else "paintRed")


@here("evening-stone", variants=8)
def evening_stone(m, v):
    """A stone that plays a part: a round of slate with its colour let into it, and as many brass studs as it is along."""
    m.stands()
    m.cylinder(1.02, 0.08, 14).paint("stormSlateDark")
    m.cylinder(0.86, 0.11, 14).paint(COLOURS[v])
    m.cylinder(0.3, 0.13, 8).paint("stormSlateLight")
    for i in range(v + 1):
        a = i / 8 * math.tau
        m.box(0.12, 0.13, 0.12).at(0.6 * math.sin(a), 0, 0.6 * math.cos(a)).paint("brass")


@here("evening-stage")
def evening_stage(m, v):
    """The stage: a half round of boards two steps up under a white shell with ribs, lamps along its lip, a drum and a stool."""
    m.stands(6.4, 3.4, 0, -0.2)
    n = 9
    front = [(-3.2, -1.5), (3.2, -1.5)] + [(3.2 * math.cos(i / n * math.pi), -0.4 + 2.0 * math.sin(i / n * math.pi)) for i in range(n + 1)]
    slab(m, front, 0.5, 0.5).paint("clothPurple")
    slab(m, grow(front, -0.14), 0.56, 0.12).paint("woodPale")
    # The shell: ribs that open upwards, with panels between them.
    for i in range(9):
        a = -80 + i * 20
        r = math.radians(a)
        with m.group().turn(a * 0.5).at(2.5 * math.sin(r), 0.5, -1.35 + 0.5 * (1 - math.cos(r))):
            m.box(0.98, 1.7 + 1.1 * math.cos(r), 0.12).tilt(x=8).paint("ivoryLight" if i % 2 else "blossomLight")
            m.box(0.12, 1.8 + 1.1 * math.cos(r), 0.18).tilt(x=8).at(-0.48, 0, 0.02).paint("sunGold")
    for i in range(7):
        a = (i + 0.5) / 7 * math.pi
        x, z = 2.95 * math.cos(a), -0.4 + 1.8 * math.sin(a)
        m.box(0.2, 0.2, 0.2).at(x, 0.56, z).paint("lampYellow").use("flame")
    m.cylinder(0.55, 0.62, 10).tilt(x=90).at(1.5, 0.98, -0.4).paint("paintRed")
    m.cylinder(0.5, 0.04, 10).tilt(x=90).at(1.5, 0.98, 0.0).paint("ivoryLight")
    m.cylinder(0.24, 0.42, 7).at(-1.6, 0.56, -0.2).paint("crate")
    m.box(0.9, 0.05, 0.05).at(-1.3, 1.5, -0.6).paint("iron")
    m.box(0.05, 0.96, 0.05).at(-1.3, 0.56, -0.6).paint("iron")


@here("evening-stove")
def evening_stove(m, v):
    """Augusta's stove: black iron, a pot of soup as wide as a wheel, a ladle, a shelf of bowls, and a pipe with a hat."""
    m.stands(1.9, 1.1)
    m.box(1.6, 0.86, 0.95).at(0, 0.1, 0).paint("iron")
    for x in (-0.65, 0.65):
        m.box(0.14, 0.12, 0.7).at(x, 0, 0).paint("steamDark")
    m.box(0.6, 0.3, 0.06).at(-0.3, 0.4, 0.48).paint("emberGold").use("flame")
    m.box(1.72, 0.08, 1.06).at(0, 0.94, 0).paint("stormSlateDeep")
    m.lathe([(0.42, 1.02), (0.5, 1.12), (0.5, 1.5), (0.54, 1.56)], 10).at(-0.32, 0, 0.02).paint("wetCopper")
    m.cylinder(0.46, 0.02, 10).at(-0.32, 1.55, 0.02).paint("coralOrange")
    m.box(0.07, 0.72, 0.07).tilt(z=-30).at(-0.2, 1.4, 0.1).paint("woodPale")
    m.cylinder(0.13, 1.9, 7).at(0.6, 1.0, -0.3).paint("iron")
    m.cone(0.28, 0.24, 7).at(0.6, 2.9, -0.3).paint("iron")
    for i in range(4):
        m.cylinder(0.16, 0.1, 8, top=0.2).at(0.42, 1.02 + i * 0.09, 0.25).paint("ivoryLight" if i % 2 else "paintBlue")


@here("evening-table")
def evening_table(m, v):
    """A round table with a cloth, a candle in a bottle, two bowls and three stools."""
    m.stands(1.2, 1.2)
    m.cylinder(0.12, 0.7, 7).paint("post")
    m.cylinder(0.72, 0.3, 10, top=0.66).at(0, 0.44, 0).paint("canvasRed")
    m.cylinder(0.7, 0.05, 10).at(0, 0.73, 0).paint("canvas")
    m.cylinder(0.08, 0.26, 6).at(0, 0.78, 0).paint("glassGreen")
    m.box(0.09, 0.16, 0.09).at(0, 1.04, 0).paint("lampYellow").use("flame")
    for a in (40, 200):
        r = math.radians(a)
        m.cylinder(0.12, 0.08, 8, top=0.16).at(0.42 * math.sin(r), 0.78, 0.42 * math.cos(r)).paint("paintBlue")
    for a in (90, 215, 330):
        r = math.radians(a)
        m.cylinder(0.2, 0.42, 7, top=0.24).at(1.1 * math.sin(r), 0, 1.1 * math.cos(r)).paint("crate")


@here("evening-bench")
def evening_bench(m, v):
    """A long bench that faces the stage, painted in stripes."""
    m.stands(2.4, 0.6)
    for x in (-0.95, 0.95):
        m.box(0.12, 0.4, 0.5).at(x, 0, 0).paint("iron")
        m.box(0.1, 0.56, 0.1).tilt(x=-10).at(x, 0.4, -0.22).paint("iron")
    for i, colour in enumerate(("clothTeal", "canvas", "clothTeal")):
        m.box(2.4, 0.07, 0.15).at(0, 0.4, -0.17 + i * 0.18).paint(colour)
    for i in range(2):
        m.box(2.4, 0.16, 0.07).at(0, 0.56 + i * 0.22, -0.26 - i * 0.04).paint("clothTeal" if i else "canvas")


@here("evening-mast")
def evening_mast(m, v):
    """What the lamps hang from: a white mast with a red foot and a flag, and two short strings of small lights."""
    m.stands(0.4, 0.4)
    m.cylinder(0.24, 0.3, 7).paint("paintRed")
    m.cylinder(0.09, 3.5, 7).paint("paintWhite")
    m.box(1.5, 0.07, 0.07).at(0, 3.0, 0).paint("post")
    m.box(0.5, 0.26, 0.05).at(0.28, 3.5, 0).paint("sunGold").use("leaves")
    for i, colour in enumerate(("coralOrange", "lampYellow", "glassPale", "blossom")):
        side = -1 if i < 2 else 1
        x = side * (0.35 + (i % 2) * 0.34)
        m.box(0.04, 0.16 + (i % 2) * 0.1, 0.04).at(x, 2.84 - (i % 2) * 0.1, 0).paint("rope")
        m.ball(0.13).at(x, 2.58 - (i % 2) * 0.1, 0).paint(colour).use("lamp")


@here("evening-lamp", sits="free")
def evening_lamp(m, v):
    """The large lantern on each mast."""
    m.ball(0.3).scale(1, 1.15, 1).at(0, 2.1, 0.32).paint("lantern").use("lamp")
    m.cylinder(0.14, 0.08, 7).at(0, 2.74, 0.32).paint("paintRed")
    m.box(0.05, 0.24, 0.05).at(0, 2.8, 0.32).paint("rope")
    m.light(0, 2.4, 0.32)


@here("evening-head", variants=3, sits="free")
def evening_head(m, v):
    """Somebody who listens: a fish's head out of the water, mouth a little open, looking up to the pier, which is at +z."""
    back, front, lip = (("fishBlue", "fishSilver", "blush"), ("clothPurple", "blossomLight", "coralPink"), ("clothGreen", "lampYellow", "coralOrange"))[v]
    m.ball(0.42).scale(0.85, 1.2, 1.05).tilt(x=18).at(0, -0.3, 0).paint(back)
    m.ball(0.3).scale(0.9, 1.1, 0.9).at(0, -0.2, 0.2).paint(front)
    m.box(0.2, 0.14, 0.08).at(0, 0.24, 0.46).paint(lip)
    for x in (-0.24, 0.24):
        m.ball(0.12).at(x, 0.32, 0.22).paint("sparkWhite")
        m.box(0.1, 0.12, 0.06).at(x * 1.02, 0.38, 0.34).paint("eye")


@here("evening-player", variants=8, sits="free")
def evening_player(m, v):
    """One of the townsfolk who gets up and plays: no two in the same clothes, and each with what their stone sounds like. They look to +z."""
    top, trousers, skin, hair = (
        ("clothMustard", "clothNavy", "skinMid", "hairDark"),
        ("clothNavy", "clothGrey", "skinLight", "hairGrey"),
        ("clothGreen", "bootLeather", "skinDark", "hairDark"),
        ("canvasRed", "clothNavy", "skinTan", "hairBrown"),
        ("clothTeal", "clothMustard", "skinLight", "hairGinger"),
        ("clothPurple", "clothPurple", "skinDark", "hairGrey"),
        ("canvas", "clothTeal", "skinMid", "hairBlond"),
        ("blossom", "clothGrey", "skinTan", "hairDark"),
    )[v]
    legs(m, trousers, "bootLeatherDark")
    body(m, top, belt="bootLeather")
    for side in (-1, 1):
        arm(m, side, top, skin, forward=44 if v != 5 else 14, bend=62 if v != 5 else 80)
    with m.group().at(0, 1.26, 0):
        skull(m, skin)
        eyes(m, height=0.05)
        hair_cap(m, hair, back=0.2 + (v % 3) * 0.06)
        if v % 2 == 0:
            m.cylinder(0.32, 0.05, 9).at(0, 0.46, 0).paint(trousers)
            m.cylinder(0.22, 0.2, 8).at(0, 0.46, 0).paint(trousers)
    wood, light = ("trunk", "maple"), "woodPale"
    if v in (0, 7):
        # A fiddle under the chin, and a pipe.
        if v == 0:
            m.box(0.24, 0.1, 0.44).at(0.1, 1.2, 0.36).paint(wood[1])
            m.box(0.07, 0.07, 0.4).at(0.1, 1.24, 0.72).paint(wood[0])
            m.box(0.6, 0.05, 0.05).at(0.0, 1.32, 0.46).paint(light)
        else:
            m.cylinder(0.05, 0.62, 6).tilt(x=70).at(0, 1.34, 0.26).paint("brass")
    elif v in (1, 3):
        tall = 1.5 if v == 1 else 0.9
        with m.group().tilt(z=0 if v == 1 else 60).at(0 if v == 1 else -0.2, 0 if v == 1 else 0.86, 0.44):
            m.box(0.5 if v == 1 else 0.4, tall * 0.55, 0.2).paint(wood[1])
            m.box(0.36, 0.1, 0.22).at(0, tall * 0.26, 0).paint(wood[0])
            m.box(0.09, tall * 0.6, 0.09).at(0, tall * 0.5, 0).paint(wood[0])
    elif v == 2:
        for x in (-0.3, 0.3):
            m.ball(0.12).at(x, 0.98, 0.46).paint("coralRed")
            m.box(0.05, 0.2, 0.05).at(x, 0.84, 0.44).paint(light)
    elif v == 4:
        m.cylinder(0.32, 0.36, 10).at(0, 0.72, 0.46).paint("paintRed")
        m.cylinder(0.34, 0.05, 10).at(0, 1.06, 0.46).paint("ivoryLight")
        for x in (-0.2, 0.2):
            m.box(0.05, 0.05, 0.42).tilt(x=20).at(x, 1.2, 0.36).paint(light)
    elif v == 6:
        m.box(0.6, 0.06, 0.06).at(0, 1.2, 0.46).paint(wood[0])
        for x in (-0.2, 0.0, 0.2):
            m.cone(0.09, 0.16, 7).at(x, 1.04, 0.46).paint("bellGold")
    m.box(0.12, 0.08 if v == 5 else 0.03, 0.03).at(0, 1.36, FRONT).paint("inkRed")


# --- Its people --------------------------------------------------------------------------


@townsperson("augusta-skillet")
def augusta_skillet(m, v):
    """Augusta Skillet: broad, sleeves rolled up, an apron with every colour of soup on it, and the ladle."""
    legs(m, "clothNavy", "bootLeather", leg=0.21)
    body(m, "paintBlue", width=0.6, depth=0.4)
    m.box(0.62, 0.36, 0.46).at(0, 0.36, 0).paint("paintBlue")
    m.box(0.46, 0.86, 0.04).at(0, 0.36, 0.225).paint("canvas")
    for x, y, colour in ((-0.1, 0.6, "coralOrange"), (0.12, 0.76, "clothGreen"), (0.02, 0.46, "paintRed")):
        m.box(0.1, 0.08, 0.02).at(x, y, 0.25).paint(colour)
    arm(m, -1, "paintBlue", "skinDark", width=0.62, thick=0.17, forward=10, out=20, bend=80)
    hand = arm(m, 1, "paintBlue", "skinDark", width=0.62, thick=0.17, forward=30, bend=60)
    with hand:
        m.box(0.06, 0.7, 0.06).at(0, -0.5, 0.06).paint("woodPale")
        m.cylinder(0.14, 0.12, 8).at(0, 0.16, 0.06).paint("rockLight")


@head_of("augusta-skillet")
def augusta_skillet_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.08)
    hair_cap(m, "hairDark", back=0.24)
    m.cylinder(0.25, 0.12, 9).at(0, 0.44, 0).paint("canvas")
    m.ball(0.27).scale(1.1, 0.7, 1.1).at(0, 0.52, 0).paint("canvas")
    m.box(0.16, 0.03, 0.03).at(0, 0.1, FRONT).paint("inkRed")
    for x in (-0.25, 0.25):
        m.ball(0.05).at(x, 0.06, 0.04).paint("brass")


@townsperson("horatio-quaver")
def horatio_quaver(m, v):
    """Horatio Quaver: long and thin in a tail coat that was black, a yellow waistcoat, and a baton held up as if it were about to begin."""
    legs(m, "clothGrey", "voidBlack", leg=0.16)
    body(m, "inkIndigo", width=0.46, depth=0.3)
    m.box(0.22, 0.52, 0.03).at(0, 0.7, 0.155).paint("clothMustard")
    for x in (-0.13, 0.13):
        m.box(0.16, 0.56, 0.06).at(x, 0.24, -0.16).paint("inkIndigo")
    m.box(0.22, 0.1, 0.05).at(0, 1.12, 0.17).paint("paintRed")
    arm(m, -1, "inkIndigo", "skinTan", width=0.46, thick=0.13, forward=60, out=10, bend=40)
    hand = arm(m, 1, "inkIndigo", "skinTan", width=0.46, thick=0.13, forward=110, bend=40)
    with hand:
        m.box(0.045, 0.5, 0.045).at(0, -0.76, 0.02).paint("paintWhite")


@head_of("horatio-quaver")
def horatio_quaver_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.1)
    # Hair that has been conducted as well.
    hair_cap(m, "hairGrey", height=0.16, back=0.3)
    for x, z, t in ((-0.3, -0.05, 40), (0.3, -0.05, -40), (-0.16, -0.24, 20), (0.16, -0.24, -20)):
        m.box(0.16, 0.36, 0.16).tilt(z=t).at(x, 0.24, z).paint("hairGrey")
    m.box(0.26, 0.05, 0.05).at(0, 0.13, FRONT + 0.01).paint("hairGrey")


@townsperson("zelda-twelvetrees")
def zelda_twelvetrees(m, v):
    """Zelda Twelvetrees: a drum on her back, cymbals at her knees, a horn under one arm, and a striped jersey in between."""
    legs(m, "clothTeal", "paintRed")
    body(m, "canvas", belt="bootLeather")
    for y in (0.8, 0.96, 1.12):
        m.box(0.52, 0.07, 0.32).at(0, y, 0).paint("canvasRed")
    m.cylinder(0.5, 0.3, 11).tilt(x=90).at(0, 1.02, -0.5).paint("paintBlue")
    m.cylinder(0.44, 0.03, 11).tilt(x=90).at(0, 1.02, -0.52).paint("ivoryLight")
    for x in (-0.05, 0.05):
        m.cylinder(0.17, 0.04, 9).tilt(z=90).at(x, 0.4, 0.12).paint("brass")
    arm(m, -1, "canvas", "skinMid", forward=30, out=14, bend=90)
    arm(m, 1, "canvas", "skinMid", forward=20, bend=70)
    m.cone(0.2, 0.44, 8).tilt(x=-80).at(-0.42, 0.98, 0.5).paint("brass")


@head_of("zelda-twelvetrees")
def zelda_twelvetrees_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.11)
    hair_cap(m, "hairGinger", back=0.3)
    for x in (-0.3, 0.3):
        m.ball(0.15).at(x, 0.22, -0.04).paint("hairGinger")
    m.box(0.5, 0.06, 0.1).at(0, 0.5, 0.04).paint("iron")
    m.cylinder(0.09, 0.16, 6).at(0, 0.54, 0.04).paint("bellGold")
    m.box(0.18, 0.05, 0.03).at(0, 0.09, FRONT).paint("inkRed")


@townsperson("bertrand-pause")
def bertrand_pause(m, v):
    """Bertrand Pause: all in white and grey, hands folded, a triangle hung round his neck that he has never struck."""
    legs(m, "choirPale", "paintWhite")
    body(m, "paintWhite", width=0.48)
    m.box(0.5, 0.4, 0.34).at(0, 0.5, 0).paint("paintWhite")
    for y in (0.72, 0.9, 1.08):
        m.ball(0.05).at(0, y, 0.17).paint("voidBlack")
    for t, x, y in ((60, -0.09, 0.86), (-60, 0.09, 0.86), (0, 0, 0.78)):
        m.box(0.24 if t == 0 else 0.05, 0.05 if t == 0 else 0.22, 0.04).tilt(z=t / 2).at(x if t else 0, y - 0.02, 0.24).paint("rockLight")
    arm(m, -1, "paintWhite", "skinLight", width=0.48, forward=40, bend=70, out=-12)
    arm(m, 1, "paintWhite", "skinLight", width=0.48, forward=96, bend=70)


@head_of("bertrand-pause")
def bertrand_pause_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.13)
    hair_cap(m, "hairDark", height=0.1, back=0.16)
    m.cylinder(0.3, 0.12, 9).at(0, 0.44, 0).paint("paintWhite")
    m.box(0.06, 0.06, 0.03).at(0, 0.09, FRONT).paint("inkRed")
    for x in (-0.11, 0.11):
        m.box(0.03, 0.08, 0.03).at(x, 0.15, FRONT + 0.005).paint("inkIndigo")


@townsperson("mungo-reed")
def mungo_reed(m, v):
    """Mungo Reed: a coat of many patches, no two buttons alike, and the comb held up to his mouth."""
    legs(m, "bootLeather", "bootLeatherDark")
    body(m, "clothMustard", width=0.54, depth=0.34)
    m.box(0.58, 0.44, 0.4).at(0, 0.36, 0).paint("clothMustard")
    for x, y, colour in ((-0.16, 0.5, "clothTeal"), (0.16, 0.66, "canvasRed"), (-0.14, 0.92, "clothPurple"), (0.18, 1.02, "clothGreen")):
        m.box(0.18, 0.18, 0.03).at(x, y, 0.2).paint(colour)
    arm(m, -1, "clothMustard", "skinTan", width=0.54, forward=70, bend=100, out=-8)
    arm(m, 1, "clothMustard", "skinTan", width=0.54, forward=70, bend=100, out=-8)
    m.box(0.36, 0.1, 0.04).at(0, 1.32, 0.34).paint("boneOld")


@head_of("mungo-reed")
def mungo_reed_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.08)
    hair_cap(m, "hairBrown", height=0.18, back=0.36)
    beard(m, "hairBrown", length=0.12)
    m.cylinder(0.36, 0.05, 9).at(0, 0.48, 0).paint("clothGreen")
    m.cylinder(0.24, 0.16, 8, top=0.18).at(0, 0.5, 0).paint("clothGreen")
    m.box(0.05, 0.34, 0.12).tilt(x=20).at(0.2, 0.54, -0.1).paint("coralOrange")
