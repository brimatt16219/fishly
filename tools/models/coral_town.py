"""
What Coral Steps was filled with (task 5.115.2): its postman, the one who knows
it all and the man with the marble; the washing lines and the table that stand
there for the people who go about their day, and what those carry; what the
errands of the two towns have one pick up; and what Marisol Quill gives whoever
has brought her enough fish.
"""

import math

from aquarium import decor
from bobbers import bobber
from character import TOP, hat
from kit import model
from town import GROUP, thing
from townsfolk import FRONT, HEAD, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson


# --- The postman, by the mailbox ------------------------------------------------------


@townsperson("hilarion")
def hilarion(m, v):
    """Hilarion Stagg: round and red, leaning on a walking stick with both hands, a flat bag and a rolled blanket."""
    legs(m, "clothGrey", "bootLeather", leg=0.2)
    for x in (-0.13, 0.13):
        m.box(0.22, 0.09, 0.22).at(x, 0.42, 0).paint("paintWhite")
    with m.group() as top:
        body(m, "coralRed", width=0.58, depth=0.4, belt="bootLeatherDark")
        m.box(0.46, 0.34, 0.08).at(0, HIP + 0.06, 0.2).paint("coralRed")
        m.box(0.08, 0.5, 0.02).at(0, HIP + 0.06, 0.245).paint("sunGold")
        for y in (0.14, 0.28, 0.42):
            m.box(0.06, 0.05, 0.03).at(0, HIP + y, 0.25).paint("brass")
        # The bag, on his back, quite flat; and a cushion tied on top, for stairs.
        m.box(0.44, 0.4, 0.1).at(0, HIP + 0.06, -0.25).paint("post")
        m.box(0.46, 0.14, 0.13).at(0, HIP + 0.32, -0.25).paint("door")
        m.box(0.4, 0.15, 0.2).at(0, HIP + 0.48, -0.27).paint("canvasBlue")
        for x in (-0.12, 0.12):
            m.box(0.04, 0.17, 0.22).at(x, HIP + 0.47, -0.27).paint("rope")
        for x in (-0.2, 0.2):
            m.box(0.07, 0.56, 0.02).at(x, HIP + 0.04, 0.205).paint("post")
        arm(m, 1, "coralRed", "skinLight", width=0.58, forward=40, bend=30, out=-30)
        arm(m, -1, "coralRed", "skinLight", width=0.58, forward=40, bend=30, out=-30)
    top.tilt(x=10).at(0, 0.0, -0.11)
    # The stick both hands rest on.
    m.cylinder(0.035, 0.84, 6).tilt(x=-4).at(0, 0, 0.56).paint("trunk")
    m.ball(0.07).at(0, 0.8, 0.5).paint("woodPale")


@head_of("hilarion")
def hilarion_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.26, height=0.07)
    for x in (-0.16, 0.16):
        m.box(0.11, 0.08, 0.02).at(x, 0.12, FRONT + 0.01).paint("blush")
    # Out of breath: a round mouth under a small red moustache.
    m.box(0.1, 0.08, 0.02).at(0, 0.03, FRONT + 0.005).paint("coralDark")
    m.box(0.24, 0.05, 0.05).at(0, 0.12, FRONT + 0.02).paint("hairGinger")
    m.box(HEAD + 0.03, 0.18, 0.1).at(0, 0.18, -0.19).paint("hairGinger")
    # A sun helmet of straw with the band of the post round it.
    m.lathe([(0.4, 0.36), (0.38, 0.4), (0.27, 0.43), (0.26, 0.54), (0.18, 0.64), (0.0, 0.67)], 10).paint("woodPale")
    m.cylinder(0.275, 0.07, 10).at(0, 0.42, 0).paint("coralRed")
    m.box(0.1, 0.1, 0.03).at(0, 0.43, 0.27).paint("sunGold")


# --- The one who knows it all, on the beach --------------------------------------------


@townsperson("theodora")
def theodora(m, v):
    """Theodora Plumb: tall and quite straight, one arm held out level, a brass bob hanging from it dead still."""
    legs(m, "ivoryLight", "voidBlack", leg=0.15)
    m.box(0.42, HIP - 0.06, 0.32).at(0, 0.1, 0).paint("inkIndigo")
    body(m, "inkIndigo", width=0.44, depth=0.28, belt="brass")
    # A white collar, and a ruler down her front where others have buttons.
    m.box(0.36, 0.08, 0.3).at(0, HIP + 0.52, 0.0).paint("paintWhite")
    m.box(0.07, 0.86, 0.02).at(0, HIP - 0.42, 0.17).paint("woodPale")
    for i in range(8):
        m.box(0.045 if i % 2 else 0.07, 0.015, 0.012).at(0, HIP - 0.38 + i * 0.11, 0.182).paint("voidBlack")
    # A roll of plans under her other arm.
    m.cylinder(0.075, 0.6, 7).tilt(x=78).at(0.36, HIP + 0.12, -0.24).paint("paintWhite")
    m.cylinder(0.08, 0.07, 7).tilt(x=78).at(0.36, HIP + 0.16, 0.0).paint("inkRed")
    arm(m, 1, "inkIndigo", "skinDark", width=0.44, thick=0.13, forward=8, bend=48)
    hand = arm(m, -1, "inkIndigo", "skinDark", width=0.44, thick=0.13, forward=88, bend=0)
    # The line: straight down from the hand, whatever else is not.
    x, z = -0.285, 0.58
    m.box(0.13, 0.06, 0.06).at(x, 1.17, z).paint("skinDark")
    m.box(0.025, 0.86, 0.025).at(x, 0.32, z).paint("canvasRed")
    m.lathe([(0.0, 0.12), (0.075, 0.26), (0.05, 0.33), (0.0, 0.35)], 7).at(x, 0, z).paint("brass")
    m.stands(0.8, 0.9)


@head_of("theodora")
def theodora_head(m, v):
    skull(m, "skinDark")
    eyes(m, y=0.27)
    # Spectacles as square as a window, and hair parted along a ruler.
    for x in (-0.11, 0.11):
        m.box(0.17, 0.03, 0.03).at(x, 0.3, FRONT + 0.015).paint("brass")
        m.box(0.17, 0.03, 0.03).at(x, 0.16, FRONT + 0.015).paint("brass")
        for side in (-0.085, 0.085):
            m.box(0.025, 0.15, 0.03).at(x + side, 0.17, FRONT + 0.015).paint("brass")
    m.box(0.12, 0.025, 0.02).at(0, 0.07, FRONT).paint("coralDark")
    hair_cap(m, "hairGrey", back=0.34)
    m.box(0.02, 0.03, 0.47).at(0, 0.54, 0).paint("skinDark")
    # Two knots of it, at the same height to a hair.
    for x in (-0.31, 0.31):
        m.ball(0.12).at(x, 0.3, -0.06).paint("hairGrey")
    m.box(0.56, 0.025, 0.05).at(0, 0.6, -0.04).paint("woodPale")


# --- The man with the marble, on the third step ------------------------------------------


@townsperson("corby")
def corby(m, v):
    """Corby Tull: sitting on the ground with his knees up, ready to go, and a yard before him one blue marble."""
    # Low to the ground: thighs up to the knee, and shins down again.
    for side in (-1, 1):
        x = side * 0.14
        with m.group() as thigh:
            m.box(0.18, 0.4, 0.18).at(0, 0, 0).paint("clothMustard")
        thigh.tilt(x=48).at(x, 0.12, 0.02)
        with m.group() as shin:
            m.box(0.15, 0.36, 0.15).at(0, 0, 0).paint("skinMid")
        shin.tilt(x=-16).at(x, 0.06, 0.45)
        # Running shoes, a good deal newer than the rest of him.
        m.box(0.19, 0.11, 0.3).at(x, 0, 0.52).paint("paintWhite")
        m.box(0.195, 0.04, 0.12).at(x, 0.05, 0.52).paint("paintRed")
    m.box(0.44, 0.16, 0.32).at(0, 0, 0.0).paint("clothMustard")
    with m.group() as top:
        body(m, "clothTeal", width=0.48, depth=0.3)
        for y in (0.16, 0.34):
            m.box(0.49, 0.07, 0.31).at(0, HIP + y, 0).paint("canvas")
        # Bags of nothing on his back: he travels light.
        m.box(0.3, 0.3, 0.12).at(0, HIP + 0.18, -0.2).paint("post")
        arm(m, 1, "clothTeal", "skinMid", width=0.48, forward=48, bend=24, out=-6)
        arm(m, -1, "clothTeal", "skinMid", width=0.48, forward=48, bend=24, out=-6)
    top.at(0, 0.14 - HIP + 0.02, 0)
    # The marble. A ring drawn round it, to see whether it has moved.
    m.ball(0.12, 2).at(0.06, 0.0, 1.12).paint("poolTurquoise")
    m.ball(0.045).at(0.1, 0.13, 1.2).paint("sparkWhite")
    m.box(0.02, 0.17, 0.09).turn(30).at(0.05, 0.035, 1.17).paint("coralMagenta")
    for i in range(10):
        a = i * math.pi / 5
        m.box(0.12, 0.015, 0.035).turn(-math.degrees(a) + 90).at(0.06 + math.cos(a) * 0.27, 0, 1.12 + math.sin(a) * 0.27).paint("paintWhite")
    m.stands(0.7, 0.9)


@head_of("corby")
def corby_head(m, v):
    skull(m, "skinMid")
    # Eyes wide, and on one thing.
    eyes(m, y=0.28, height=0.12, width=0.1)
    m.box(0.08, 0.03, 0.02).at(0, 0.08, FRONT).paint("coralDark")
    m.box(0.42, 0.16, 0.08).at(0, 0.03, FRONT).paint("hairBrown")
    m.box(HEAD + 0.02, 0.12, 0.3).at(0, 0.04, 0.05).paint("hairBrown")
    m.box(0.13, 0.05, 0.03).at(0, 0.1, FRONT + 0.045).paint("skinMid")
    # Hair blown back by going round and round one way: to the left.
    m.box(HEAD + 0.04, 0.1, 0.46).at(0, 0.46, 0).paint("hairBrown")
    for y, z, long in ((0.36, -0.08, 0.2), (0.44, 0.04, 0.26), (0.28, -0.14, 0.16), (0.48, -0.14, 0.24)):
        m.box(long, 0.09, 0.14).tilt(z=14).at(0.24 + long / 2, y, z).paint("hairBrown")
    m.box(0.05, 0.3, 0.4).at(-0.24, 0.2, -0.02).paint("hairBrown")
    m.box(HEAD + 0.05, 0.07, 0.48).at(0, 0.38, 0).paint("canvasRed")


# --- What stands there for those who go about their day ------------------------------------


# What hangs on each: how far along, how wide and long, and the colour.
WASHING = (
    ((-1.05, 0.52, 0.86, "paintWhite"), (-0.38, 0.4, 0.56, "coralYellow"), (0.26, 0.56, 0.9, "paintWhite"), (0.98, 0.44, 0.5, "coralPink")),
    ((-0.98, 0.42, 0.52, "canvasBlue"), (-0.34, 0.6, 0.84, "coralLavender"), (0.36, 0.4, 0.5, "canvas"), (0.98, 0.46, 0.66, "clothTeal")),
    ((-1.0, 0.56, 0.6, "canvasRed"), (-0.3, 0.42, 0.88, "canvas"), (0.32, 0.5, 0.54, "poolMint"), (0.98, 0.42, 0.8, "canvasRed")),
    ((-1.02, 0.42, 0.58, "clothPurple"), (-0.36, 0.58, 0.8, "paintWhite"), (0.36, 0.44, 0.5, "clothMustard"), (1.0, 0.44, 0.62, "clothPurple")),
)


@model("drip-line", GROUP, variants=len(WASHING))
def drip_line(m, v):
    """A washing line along x, sagging with the wet, and a puddle under all of it. The lowest has the most of both."""
    for x in (-1.5, 1.5):
        m.cylinder(0.055, 1.96, 6).at(x, 0, 0).paint("ivoryDark")
        m.box(0.09, 0.09, 0.34).at(x, 1.86, 0).paint("bronze")
        m.box(0.2, 0.12, 0.2).at(x, 0, 0).paint("ivoryShade")
    for x, tilt in ((-0.75, -4.6), (0.75, 4.6)):
        m.box(1.52, 0.025, 0.025).tilt(z=tilt).at(x, 1.83, 0).paint("rope")
    for x, wide, long, colour in WASHING[v]:
        top = 1.8 - 0.1 * (1 - abs(x) / 1.5)
        m.box(wide, long, 0.035).at(x, top - long, 0).paint(colour)
        # Darker at the hem, where the water gathers.
        m.box(wide + 0.004, 0.07, 0.04).at(x, top - long, 0).paint("lampSky" if colour == "paintWhite" else colour)
        for side in (-0.36, 0.36):
            m.box(0.035, 0.1, 0.07).at(x + side * wide, top - 0.05, 0).paint("woodPale")
    for i in range(2 + v // 2):
        x = -0.7 + i * 0.72
        m.cylinder(0.34 + 0.05 * v, 0.02, 9).scale(1.25, 1, 0.8).at(x, 0, 0.05 * (i % 2)).paint("poolFilm")


@model("short-table", GROUP)
def short_table(m, v):
    """
    A table 0.72 m high whose left leg (-x) is short, so that all that is on it
    leans that way, and a game of shells that has slid to that side.
    """
    lean = 7
    for x, z, high in ((-0.4, 0.3, 0.6), (-0.4, -0.3, 0.6), (0.4, 0.3, 0.7), (0.4, -0.3, 0.7)):
        m.box(0.09, high, 0.09).at(x, 0, z).paint("post")
    # What has been put under it, in a tidy pile beside it.
    for i in range(6):
        m.box(0.24 - 0.02 * (i % 2), 0.045, 0.2).turn(i * 17).at(-0.02, i * 0.045, -0.06).paint("ivoryLight" if i % 2 else "ivoryShade")
    with m.group() as top:
        m.box(1.08, 0.07, 0.9).at(0, 0, 0).paint("woodPale")
        m.box(1.1, 0.04, 0.92).at(0, -0.03, 0).paint("post")
        for i in range(4):
            for k in range(4):
                if (i + k) % 2:
                    m.box(0.16, 0.012, 0.16).at(-0.24 + i * 0.16, 0.07, -0.24 + k * 0.16).paint("clothTeal")
        # Every piece of both of them, all up against the left edge.
        for i, (x, z, colour) in enumerate((
            (-0.47, -0.3, "coralRed"), (-0.46, -0.16, "porcelain"), (-0.47, 0.0, "coralRed"), (-0.46, 0.15, "porcelain"),
            (-0.47, 0.3, "coralRed"), (-0.33, -0.08, "porcelain"), (-0.32, 0.22, "porcelain"),
        )):
            m.lathe([(0.055, 0), (0.05, 0.05), (0.0, 0.1)], 6).turn(i * 20).at(x, 0.07, z).paint(colour)
        # Two cups: one with its saucer on the wrong side.
        m.lathe([(0.045, 0), (0.07, 0.11)], 7).at(-0.4, 0.07, 0.4).paint("porcelain")
        m.lathe([(0.045, 0), (0.07, 0.11)], 7).at(0.3, 0.07, -0.34).paint("coralYellow")
    top.tilt(z=lean).at(0, 0.655, 0)


@model("short-stool", GROUP)
def short_stool(m, v):
    """Something to sit on by it, as high as anybody of those who go about their day sits down to."""
    for x in (-0.15, 0.15):
        for z in (-0.13, 0.13):
            m.box(0.07, 0.34, 0.07).at(x, 0, z).paint("post")
    m.box(0.44, 0.07, 0.4).at(0, 0.33, 0).paint("woodPale")


# --- What is carried ---------------------------------------------------------------------


@thing("yoke")
def walker_yoke(m, v):
    """Across the shoulders, along x, its origin at the nape: two full buckets on it."""
    m.box(1.5, 0.07, 0.1).at(0, 0, 0).paint("woodPale")
    m.box(0.4, 0.06, 0.18).at(0, 0.03, 0.01).paint("canvasBlue")
    for x in (-0.72, 0.72):
        m.box(0.025, 0.36, 0.025).at(x, -0.36, 0).paint("rope")
        m.lathe([(0.13, -0.66), (0.19, -0.36)], 8).at(x, 0, 0).paint("bronze")
        m.cylinder(0.2, 0.04, 8).at(x, -0.42, 0).paint("bronzeDark")
        m.cylinder(0.165, 0.02, 8).at(x, -0.375, 0).paint("poolTurquoise")


@thing("lead")
def walker_lead(m, v):
    """A red cord from the fist down to the ground, a yard behind whoever holds it."""
    # From (0, 0) by the fist to (-0.68, -1.1): in three pieces, slack in the middle.
    points = ((0.0, 0.0), (-0.36, -0.3), (-0.54, -0.68), (-0.6, -1.12))
    for (y0, z0), (y1, z1) in zip(points, points[1:]):
        long = math.hypot(y1 - y0, z1 - z0)
        lean = math.degrees(math.atan2(y1 - y0, -(z1 - z0)))
        m.box(0.03, 0.03, long).tilt(x=lean).at(0, (y0 + y1) / 2, (z0 + z1) / 2).paint("canvasRed")
    m.box(0.05, 0.09, 0.09).at(0, -0.04, 0).paint("canvasRed")


@thing("snail", sits="ground")
def walker_snail(m, v):
    """The snail: as big as a loaf, with a red collar and a shell that somebody polishes. It faces +z."""
    m.loft([
        [(-0.05, 0, -0.32), (0.05, 0, -0.32), (0.04, 0.03, -0.32), (-0.04, 0.03, -0.32)],
        [(-0.12, 0, -0.1), (0.12, 0, -0.1), (0.1, 0.1, -0.1), (-0.1, 0.1, -0.1)],
        [(-0.11, 0, 0.16), (0.11, 0, 0.16), (0.09, 0.12, 0.16), (-0.09, 0.12, 0.16)],
        [(-0.08, 0.02, 0.32), (0.08, 0.02, 0.32), (0.07, 0.22, 0.3), (-0.07, 0.22, 0.3)],
    ]).paint("skinTan")
    m.box(0.16, 0.15, 0.13).at(0, 0.13, 0.31).paint("skinTan")
    for x in (-0.05, 0.05):
        m.box(0.03, 0.15, 0.03).tilt(z=-x * 200, x=10).at(x, 0.26, 0.34).paint("skinTan")
        m.ball(0.035).at(x * 1.7, 0.38, 0.37).paint("eye")
    m.box(0.21, 0.06, 0.17).tilt(x=-18).at(0, 0.09, 0.22).paint("canvasRed")
    m.box(0.05, 0.05, 0.04).at(0, 0.1, 0.33).paint("sunGold")
    # The shell: a coil, seen from both sides.
    m.cylinder(0.24, 0.2, 10).tilt(z=90).at(0.1, 0.29, -0.06).paint("coralPink")
    for side in (-1, 1):
        for r, out, colour in ((0.18, 0.12, "coralOrange"), (0.12, 0.15, "coralPink"), (0.06, 0.18, "coralOrange")):
            m.cylinder(r, 0.04, 9).tilt(z=90).at(side * out + 0.02, 0.29, -0.06).paint(colour)


# --- What the errands have one pick up or put down --------------------------------------------


@model("blue-marble", "quests")
def blue_marble(m, v):
    """One of Ondine's three, against nothing at all, and the way it came."""
    m.ball(0.14, 2).at(0, -0.01, 0).paint("canvasBlue")
    m.ball(0.05).at(-0.04, 0.17, 0.08).paint("sparkWhite")
    m.box(0.025, 0.2, 0.11).turn(35).at(0, 0.03, 0.05).paint("coralYellow")
    for i in range(4):
        m.box(0.13, 0.015, 0.05).at(0.36 + i * 0.24, 0, 0.02 * (i % 2)).paint("paintWhite")


@model("nearly-post", "quests")
def nearly_post(m, v):
    """Three letters with a string round them on a stone of their own, and a note stood up on top."""
    m.box(0.62, 0.16, 0.48).paint("ivoryShade")
    m.box(0.56, 0.06, 0.42).at(0, 0.16, 0).paint("ivoryLight")
    for i, colour in enumerate(("paintWhite", "wallYellow", "paintWhite")):
        m.box(0.42, 0.045, 0.29).turn(i * 9 - 8).at(0, 0.22 + i * 0.05, 0).paint(colour)
    m.box(0.04, 0.17, 0.33).at(0, 0.215, 0).paint("canvasRed")
    m.box(0.45, 0.17, 0.04).at(0, 0.215, 0).paint("canvasRed")
    with m.group() as note:
        m.box(0.3, 0.24, 0.025).paint("paintWhite")
        m.box(0.2, 0.03, 0.03).at(0, 0.14, 0.003).paint("inkIndigo")
        for y in (0.05, 0.09):
            m.box(0.22, 0.015, 0.03).at(0, y, 0.003).paint("inkRed")
    note.tilt(x=-14).at(0, 0.38, -0.02)


@model("stair-chip", "quests")
def stair_chip(m, v):
    """A flat piece that has come off the stair, tilted on a pebble so that it is seen."""
    m.ball(0.1).at(0.1, -0.02, -0.08).paint("ivoryDark")
    with m.group() as chip:
        m.loft([
            [(-0.3, 0, -0.2), (0.22, 0, -0.26), (0.32, 0, 0.12), (-0.14, 0, 0.26)],
            [(-0.28, 0.09, -0.18), (0.2, 0.09, -0.24), (0.3, 0.09, 0.1), (-0.13, 0.09, 0.24)],
        ]).paint("ivoryLight")
        m.box(0.3, 0.012, 0.05).turn(18).at(0, 0.09, 0).paint("poolTurquoise")
    chip.tilt(x=10, z=-8).at(0, 0.07, 0)


# --- What Marisol gives, which is not for sale ---------------------------------------------


@bobber("lift-basket")
def lift_basket(m, v):
    """The basket of the rope lift, small, with a fish looking over the side to see how far it is."""
    m.lathe([(0.09, -0.12), (0.15, 0.0), (0.16, 0.08)], 8).paint("crate")
    m.lathe([(0.165, 0.05), (0.165, 0.09)], 8).paint("canvasBlue")
    m.box(0.09, 0.1, 0.06).at(0.05, 0.07, 0.07).paint("coralOrange")
    m.box(0.025, 0.03, 0.02).at(0.05, 0.12, 0.1).paint("eye")
    for x in (-0.13, 0.13):
        m.box(0.022, 0.24, 0.022).tilt(z=x * 200).at(x, 0.08, 0).paint("rope")
    m.box(0.07, 0.05, 0.05).at(0, 0.3, 0).paint("brass")


@decor("halfway-bench")
def halfway_bench(m, v):
    """Four steps with a bench on the second, facing the way one came: a rest for the knees of a fish."""
    for i in range(4):
        m.box(1.0, 0.19, 0.24).at(0, i * 0.19, 0.3 - i * 0.24).paint("ivoryLight" if i % 2 else "ivory")
        if i:
            m.box(1.0, i * 0.19, 0.24).at(0, 0, 0.3 - i * 0.24).paint("ivoryShade")
    for x in (-0.46, 0.46):
        m.cylinder(0.05, 0.94, 6).at(x, 0, -0.42).paint("bronze")
        m.ball(0.08).at(x, 0.9, -0.42).paint("sunGold")
    # The bench, right in the way.
    for x in (-0.18, 0.18):
        m.box(0.05, 0.14, 0.14).at(x, 0.38, 0.05).paint("post")
    m.box(0.5, 0.05, 0.18).at(0, 0.52, 0.05).paint("canvasBlue")
    m.box(0.5, 0.16, 0.04).tilt(x=-10).at(0, 0.6, -0.05).paint("canvasBlue")
    m.box(0.16, 0.05, 0.12).at(0.14, 0.57, 0.06).paint("coralRed")


@hat("fishbasket")
def hat_fishbasket(m, v):
    """Her basket upside down on one's head, handle and all, and one sprat's tail that has not noticed."""
    m.lathe([(0.35, TOP - 0.04), (0.33, TOP + 0.05), (0.26, TOP + 0.22), (0.0, TOP + 0.24)], 9).paint("woodPale").use("tint")
    m.lathe([(0.37, TOP - 0.05), (0.37, TOP + 0.01)], 9).paint("canvasBlue").use("trim")
    m.cylinder(0.3, 0.035, 9).at(0, TOP + 0.13, 0).paint("canvasBlue").use("trim")
    for x in (-0.36, 0.36):
        m.box(0.035, 0.24, 0.05).at(x, TOP - 0.24, 0).paint("woodPale").use("tint")
    with m.group() as tail:
        m.box(0.05, 0.12, 0.09).paint("fishSilver")
        for lean in (-34, 34):
            m.box(0.04, 0.14, 0.06).tilt(x=lean).at(0, 0.09, 0).paint("fishBlue")
    tail.tilt(z=-24).at(0.16, TOP + 0.2, 0.06)
