"""
Things to wear for a laugh (task 5.99): masks over the whole head, three
costumes, lamps for the belt and things that hang in the air over the head.

- `hat-<id>`: a mask. It hangs from the neck like any hat, and goes right round
  the head, whose box reaches 0.23 to the sides, 0.21 to the front and 0.48 up.
  The game leaves out the face and the hair under it.
- `costume-<id>-<joint>`: worn in place of all clothes, cut like those in
  clothes.py. Its `head` leaves the face open.
- `lamp-<id>`: hung from the waist, y = 0, in front at the player's left. Its
  `lamp` surfaces glow after dark.
- `over-<id>`: about its own middle, which the game lifts over the head.
"""

import math

from clothes import CALF, DEPTH, GROUND, LEG, LOWER, SHIN, THIGH, UPPER, flare, skin
from kit import model


def tint(shape, color="canvasRed"):
    return shape.paint(color).use("tint")


def trim(shape, color="canvas"):
    return shape.paint(color).use("trim")


def mask(name):
    return model("hat-" + name, "character", sits="joint")


def costume(name, joint):
    return model("costume-{:s}-{:s}".format(name, joint), "character", sits="joint")


def lamp(name):
    return model("lamp-" + name, "character", sits="joint")


def over(name):
    return model("over-" + name, "character", sits="joint")


# ---------------------------------------------------------------- masks


@mask("paperbag")
def paperbag(m, v):
    m.box(0.58, 0.56, 0.52).at(0, -0.02, 0).paint("woodPale")
    # The fold at the top, and a corner that has been sat on.
    m.prism(0.58, 0.1, 0.52).at(0, 0.54, 0).paint("woodPale")
    m.box(0.6, 0.03, 0.54).at(0, 0.05, 0).paint("sand")
    # Two holes, not quite level, and a mouth somebody drew.
    m.box(0.12, 0.11, 0.03).at(-0.12, 0.25, 0.26).paint("voidBlack")
    m.box(0.1, 0.13, 0.03).at(0.12, 0.27, 0.26).paint("voidBlack")
    for x, y in ((-0.12, 0.15), (-0.06, 0.12), (0, 0.11), (0.06, 0.12), (0.12, 0.15)):
        tint(m.box(0.065, 0.035, 0.02).at(x, y, 0.262))


@mask("kettle")
def kettle(m, v):
    tint(m.lathe([(0.3, -0.02), (0.37, 0.1), (0.36, 0.32), (0.24, 0.5)], 10))
    trim(m.cylinder(0.25, 0.04, 10).at(0, 0.5, 0), "brass")
    trim(m.ball(0.06).at(0, 0.57, 0), "brass")
    # The spout goes forward, like a nose.
    with m.group() as spout:
        tint(m.cylinder(0.085, 0.3, 7, top=0.05))
    spout.tilt(x=52).at(0, 0.14, 0.3)
    for x in (-0.13, 0.13):
        m.box(0.09, 0.1, 0.05).at(x, 0.28, 0.33).paint("voidBlack")
    # The handle over it all.
    for side in (-1, 1):
        trim(m.box(0.045, 0.3, 0.06).tilt(z=side * -8).at(side * 0.27, 0.44, 0), "iron")
    trim(m.box(0.5, 0.06, 0.08).at(0, 0.72, 0), "iron")


@mask("gull")
def gull(m, v):
    m.ball(0.36, 2).scale(0.92, 0.9, 0.92).at(0, -0.08, 0).paint("paintWhite")
    m.cylinder(0.27, 0.12, 8, top=0.3).at(0, -0.04, 0).paint("paintWhite")
    m.pyramid(0.16, 0.36, 0.13).tilt(x=96).at(0, 0.24, 0.28).paint("coralYellow")
    tint(m.box(0.05, 0.05, 0.07).at(0, 0.14, 0.46))
    # It looks past you, at your lunch.
    for side in (-1, 1):
        m.box(0.03, 0.12, 0.12).at(side * 0.315, 0.27, 0.12).paint("coralYellow")
        m.box(0.04, 0.07, 0.07).at(side * 0.322, 0.295, 0.13).paint("voidBlack")
    for i in range(3):
        m.box(0.04, 0.12, 0.05).tilt(x=-30 - i * 16).at((i - 1) * 0.05, 0.53, -0.06 - i * 0.04).paint("cloudShade")


@mask("fullmoon")
def fullmoon(m, v):
    m.ball(0.42, 2).at(0, -0.17, 0).paint("moonWhite")
    for x, y, z, r in ((-0.2, 0.46, 0.24, 0.09), (0.28, 0.32, 0.2, 0.07), (0.05, 0.6, 0.16, 0.06), (-0.33, 0.2, -0.14, 0.11), (0.2, 0.42, -0.28, 0.1), (-0.05, 0.1, -0.36, 0.08)):
        # Craters, as flat plates in the ball.
        k = 0.4 / math.sqrt(x * x + (y - 0.25) ** 2 + z * z)
        m.ball(r).at(x * k * 0.85, 0.25 + (y - 0.25) * k * 0.85 - r, z * k * 0.85).paint("cloudShade")
    # Asleep, and pleased about it.
    for x in (-0.14, 0.14):
        m.box(0.13, 0.035, 0.04).at(x, 0.27, 0.385).paint("inkIndigo")
        for s in (-1, 1):
            m.box(0.035, 0.035, 0.04).at(x + s * 0.075, 0.3, 0.38).paint("inkIndigo")
    for x, y in ((-0.08, 0.13), (0, 0.1), (0.08, 0.13)):
        m.box(0.085, 0.035, 0.04).at(x, y, 0.385).paint("inkIndigo")
    # A nightcap for a colour.
    tint(m.cylinder(0.27, 0.08, 9).at(0, 0.55, -0.02))
    tint(m.cone(0.25, 0.3, 9).tilt(z=-14).at(0.02, 0.6, -0.02))
    m.ball(0.07).at(0.11, 0.9, -0.02).paint("paintWhite")


@mask("cabbage")
def cabbage(m, v):
    m.ball(0.35, 1).at(0, -0.06, 0).paint("springPale")
    # Leaves folded over each other, the outer ones darker and turned out at the tip.
    for ring, (count, r, low, tall, wide, lean, paint) in enumerate((
        (5, 0.3, 0.06, 0.46, 0.34, -16, "leavesLight"), (6, 0.33, -0.04, 0.36, 0.36, 12, "leaves"),
    )):
        for i in range(count):
            a = i * 360 / count + (0 if ring else 36)
            if abs((a + 180) % 360 - 180) < 20 and ring == 1:
                continue
            with m.group() as leaf:
                m.box(wide, tall, 0.05).tilt(x=lean).at(0, low, r).paint(paint)
                m.box(0.035, tall * 0.9, 0.06).tilt(x=lean).at(0, low, r + 0.005).paint("springPale")
            leaf.turn(a)
    for x in (-0.11, 0.11):
        m.box(0.09, 0.09, 0.05).at(x, 0.24, 0.35).paint("voidBlack")
    m.box(0.1, 0.03, 0.05).at(0, 0.15, 0.35).paint("voidBlack")
    # A ladybird in the painted colour.
    tint(m.box(0.09, 0.06, 0.1).at(0.1, 0.57, 0.1))
    m.box(0.05, 0.05, 0.03).at(0.1, 0.57, 0.16).paint("voidBlack")


@mask("otter")
def otter(m, v):
    m.box(0.58, 0.46, 0.52).at(0, 0, 0).paint("bootLeather").bevel(0.09)
    m.box(0.36, 0.2, 0.14).at(0, 0.05, 0.27).paint("furPale").bevel(0.05)
    m.box(0.12, 0.08, 0.06).at(0, 0.2, 0.33).paint("voidBlack")
    for side in (-1, 1):
        m.box(0.08, 0.09, 0.04).at(side * 0.16, 0.27, 0.25).paint("voidBlack")
        m.box(0.03, 0.03, 0.02).at(side * 0.15, 0.32, 0.272).paint("sparkWhite")
        m.box(0.13, 0.12, 0.08).at(side * 0.25, 0.38, -0.02).paint("bootLeatherDark")
        for y in (0.1, 0.15):
            m.box(0.2, 0.014, 0.014).tilt(z=side * (8 if y > 0.12 else -8)).at(side * 0.25, y, 0.32).paint("ivoryLight")
    # A neckerchief for the painted colour.
    tint(m.box(0.6, 0.08, 0.54).at(0, -0.04, 0))
    tint(m.pyramid(0.26, 0.16, 0.05).tilt(z=180).at(0, -0.01, 0.27))


# ---------------------------------------------------------------- the haystack

HAY = ("wheat", "thatch")


def straws(m, count, radius, y, length, lean=8, depth=0.75):
    """A ring of straw hanging down, every other bundle a shade darker."""
    for i in range(count):
        a = i * 360 / count
        with m.group() as bundle:
            m.box(radius * 7.0 / count, length, 0.06).tilt(x=lean).at(0, -length, radius).paint(HAY[i % 2])
        bundle.turn(a).scale(1, 1, depth).at(0, y, 0)


@costume("haystack", "torso")
def haystack_torso(m, v):
    m.lathe([(0.46, -0.06), (0.4, 0.3), (0.26, 0.62)], 9).scale(1, 1, 0.76).paint("wheat")
    straws(m, 9, 0.41, 0.36, 0.34)
    straws(m, 8, 0.3, 0.6, 0.3, 16)
    tint(m.lathe([(0.425, 0.24), (0.41, 0.31)], 9).scale(1.03, 1, 0.8))
    tint(m.box(0.12, 0.2, 0.05).tilt(z=12).at(0.08, 0.06, 0.35))
    # Somebody's fork is still in it.
    m.box(0.045, 0.62, 0.045).tilt(z=-24, x=-24).at(-0.12, 0.42, -0.26).paint("woodPale")


@costume("haystack", "hips")
def haystack_hips(m, v):
    m.lathe([(0.52, -0.42), (0.45, 0.02)], 9).scale(1, 1, 0.8).paint("thatch")
    straws(m, 10, 0.49, 0.0, 0.46, 6, 0.8)


@costume("haystack", "upper")
def haystack_upper(m, v):
    m.cylinder(0.14, UPPER, 7, top=0.11).at(0, -UPPER, 0).paint("wheat")
    straws(m, 6, 0.12, -0.04, 0.2, 8, 1)


@costume("haystack", "lower")
def haystack_lower(m, v):
    skin(m.box(0.14, 0.12, 0.14).at(0, -LOWER, 0))
    m.cylinder(0.15, 0.2, 7, top=0.11).at(0, -0.2, 0).paint("thatch")
    tint(m.cylinder(0.135, 0.04, 7).at(0, -0.1, 0))


def straw_leg(m, height):
    m.box(LEG - 0.02, height, LEG - 0.02).at(0, -height, 0).paint("clothMustard")


@costume("haystack", "thigh")
def haystack_thigh(m, v):
    straw_leg(m, THIGH)


@costume("haystack", "shin")
def haystack_shin(m, v):
    straw_leg(m, SHIN - 0.08)
    m.box(LEG + 0.03, 0.12, LEG + 0.1).at(0, GROUND, 0.04).paint("plankDark")


@costume("haystack", "head")
def haystack_head(m, v):
    # A hood of straw round the face, and a mouse who has moved in.
    m.box(0.56, 0.42, 0.26).at(0, 0.04, -0.13).paint("thatch")
    m.lathe([(0.42, 0.48), (0.28, 0.67), (0.05, 0.84)], 9).paint("wheat")
    straws(m, 9, 0.38, 0.6, 0.15, -14, 1)
    tint(m.cylinder(0.33, 0.05, 9).at(0, 0.6, 0))
    m.box(0.1, 0.09, 0.13).at(0.17, 0.7, 0.14).paint("hairGrey")
    for x in (0.13, 0.21):
        m.box(0.05, 0.05, 0.02).at(x, 0.78, 0.12).paint("blush")
    m.box(0.03, 0.03, 0.02).at(0.17, 0.73, 0.21).paint("voidBlack")


# ---------------------------------------------------------------- the lobster


@costume("lobster", "torso")
def lobster_torso(m, v):
    tint(m.box(0.66, 0.6, 0.4).at(0, 0, 0)).bevel(0.08)
    # Plates down the front, paler, and the small legs nobody uses.
    for i in range(4):
        trim(m.box(0.42 - i * 0.03, 0.11, 0.05).at(0, 0.44 - i * 0.135, 0.2), "coralOrange")
    for side in (-1, 1):
        for i in range(3):
            tint(m.box(0.16, 0.05, 0.05).tilt(z=side * -24).at(side * 0.37, 0.09 + i * 0.13, 0.12))
    # The tail behind, in rings, and its fan.
    for i in range(4):
        tint(m.box(0.44 - i * 0.05, 0.17, 0.14).tilt(x=8 + i * 9).at(0, 0.18 - i * 0.16, -0.25 - i * 0.055))
    for a in (-34, 0, 34):
        trim(m.box(0.13, 0.24, 0.05).tilt(z=a, x=140).at(a * 0.003, -0.42, -0.42), "coralOrange")


@costume("lobster", "hips")
def lobster_hips(m, v):
    tint(flare(m, 0.02, -0.13, 0.34, 0.36))


@costume("lobster", "upper")
def lobster_upper(m, v):
    tint(m.box(0.19, UPPER, 0.19).at(0, -UPPER, 0))
    trim(m.box(0.22, 0.06, 0.22).at(0, -UPPER, 0), "coralOrange")


@costume("lobster", "lower")
def lobster_lower(m, v):
    tint(m.box(0.16, 0.12, 0.16).at(0, -0.12, 0))
    # The claw, a mitten for the hand: a broad half and a narrow one.
    tint(m.box(0.17, 0.26, 0.26).at(0, -0.36, 0.0)).bevel(0.05)
    tint(m.box(0.13, 0.17, 0.12).tilt(x=-10).at(0, -0.5, 0.1)).bevel(0.03)
    tint(m.box(0.11, 0.13, 0.07).tilt(x=12).at(0, -0.47, -0.08)).bevel(0.02)
    for z in (0.03, -0.035):
        m.box(0.06, 0.05, 0.03).at(0, -0.42, z).paint("paintWhite")


@costume("lobster", "thigh")
def lobster_thigh(m, v):
    tint(m.box(LEG + 0.01, THIGH, LEG + 0.01).at(0, -THIGH, 0))


@costume("lobster", "shin")
def lobster_shin(m, v):
    tint(m.box(CALF + 0.02, SHIN - 0.08, CALF + 0.02).at(0, -SHIN + 0.08, 0))
    trim(m.box(LEG + 0.03, 0.1, LEG + 0.12).at(0, GROUND, 0.05), "coralOrange")


@costume("lobster", "head")
def lobster_head(m, v):
    tint(m.box(0.54, 0.5, 0.2).at(0, 0.02, -0.14))
    tint(m.box(0.54, 0.12, 0.46).at(0, 0.46, 0.0)).bevel(0.04)
    for side in (-1, 1):
        tint(m.box(0.06, 0.44, 0.3).at(side * 0.255, 0.04, 0.02))
        # Eyes on stalks, and feelers that go up and back.
        tint(m.box(0.05, 0.13, 0.05).tilt(z=side * -12).at(side * 0.15, 0.56, 0.16))
        m.box(0.09, 0.09, 0.09).at(side * 0.175, 0.67, 0.16).paint("voidBlack")
        m.box(0.03, 0.03, 0.02).at(side * 0.16, 0.71, 0.205).paint("sparkWhite")
        trim(m.box(0.03, 0.3, 0.03).tilt(z=side * -20, x=12).at(side * 0.07, 0.56, 0.18), "coralOrange")
        trim(m.box(0.03, 0.34, 0.03).tilt(z=side * -38, x=-24).at(side * 0.17, 0.83, 0.24), "coralOrange")


# ---------------------------------------------------------------- the lighthouse


@costume("lighthouse", "torso")
def lighthouse_torso(m, v):
    for low, high, r0, r1, paint in (
        (-0.02, 0.18, 0.43, 0.41, "white"), (0.18, 0.38, 0.41, 0.385, "band"), (0.38, 0.62, 0.385, 0.35, "white"),
    ):
        part = m.lathe([(r0, low), (r1, high)], 10).scale(1, 1, 0.84)
        tint(part) if paint == "band" else part.paint("paintWhite")
    m.box(0.11, 0.15, 0.04).at(0, 0.42, 0.3).paint("windowLit").use("solid")
    m.box(0.15, 0.03, 0.06).at(0, 0.4, 0.31).paint("rockLight")


@costume("lighthouse", "hips")
def lighthouse_hips(m, v):
    tint(m.lathe([(0.47, -0.2), (0.43, 0)], 10).scale(1, 1, 0.86))
    m.lathe([(0.51, -0.4), (0.47, -0.2)], 10).scale(1, 1, 0.88).paint("paintWhite")
    m.lathe([(0.56, -0.46), (0.52, -0.38)], 10).scale(1, 1, 0.9).paint("rock")
    # The keeper's door.
    m.box(0.17, 0.24, 0.05).at(0, -0.4, 0.43).paint("door")
    m.box(0.03, 0.03, 0.02).at(0.05, -0.29, 0.46).paint("brass")


@costume("lighthouse", "upper")
def lighthouse_upper(m, v):
    m.box(0.18, UPPER / 2, 0.18).at(0, -UPPER / 2, 0).paint("paintWhite")
    tint(m.box(0.18, UPPER / 2, 0.18).at(0, -UPPER, 0))


@costume("lighthouse", "lower")
def lighthouse_lower(m, v):
    m.box(0.17, 0.2, 0.17).at(0, -0.2, 0).paint("paintWhite")
    skin(m.box(0.14, 0.12, 0.14).at(0, -LOWER, 0))


@costume("lighthouse", "thigh")
def lighthouse_thigh(m, v):
    m.box(LEG, THIGH, LEG).at(0, -THIGH, 0).paint("rockDark")


@costume("lighthouse", "shin")
def lighthouse_shin(m, v):
    m.box(CALF + 0.02, SHIN - 0.06, CALF + 0.02).at(0, -SHIN + 0.06, 0).paint("rockDark")
    m.box(LEG + 0.05, 0.12, LEG + 0.12).at(0, GROUND, 0.04).paint("rock")
    m.box(0.1, 0.05, 0.08).at(0.05, GROUND + 0.1, 0.1).paint("weedDark")


@costume("lighthouse", "head")
def lighthouse_head(m, v):
    # The gallery round the neck, the lamp room about the face, and the roof.
    m.cylinder(0.42, 0.05, 10).at(0, -0.05, 0).paint("rockDark")
    for i in range(10):
        if i in (0, 1, 9):
            continue
        a = math.radians(i * 36)
        m.box(0.025, 0.13, 0.025).at(math.sin(a) * 0.39, 0, math.cos(a) * 0.39).paint("iron")
    m.box(0.52, 0.48, 0.22).at(0, 0, -0.13).paint("lampYellow")
    for x in (-0.26, 0.26):
        for z in (-0.24, 0.23):
            m.box(0.045, 0.5, 0.045).at(x, 0, z).paint("iron")
    m.cylinder(0.4, 0.05, 10).at(0, 0.5, 0).paint("iron")
    tint(m.lathe([(0.38, 0.55), (0.22, 0.72), (0.06, 0.82)], 10))
    m.ball(0.065).at(0, 0.85, 0).paint("brass")
    m.box(0.02, 0.16, 0.02).at(0, 0.88, 0).paint("iron")


# ---------------------------------------------------------------- lamps for the belt

SIDE, OUT = 0.2, DEPTH / 2 + 0.1


def hook(m, x=SIDE, z=OUT):
    m.box(0.035, 0.12, 0.06).at(x, -0.06, z - 0.03).paint("bootLeatherDark")


@lamp("candlestub")
def candlestub(m, v):
    hook(m)
    tint(m.cylinder(0.075, 0.03, 7).at(SIDE, -0.2, OUT))
    m.cylinder(0.04, 0.1, 6).at(SIDE, -0.17, OUT).paint("ivoryLight")
    m.pyramid(0.045, 0.08, 0.045).at(SIDE, -0.07, OUT).paint("lantern").use("flame")


@lamp("beltlantern")
def beltlantern(m, v):
    hook(m)
    m.box(0.13, 0.15, 0.13).at(SIDE, -0.25, OUT).paint("lantern").use("lamp")
    tint(m.box(0.17, 0.035, 0.17).at(SIDE, -0.28, OUT))
    tint(m.pyramid(0.18, 0.07, 0.18).at(SIDE, -0.1, OUT))
    for x in (-0.065, 0.065):
        m.box(0.02, 0.15, 0.02).at(SIDE + x, -0.25, OUT + 0.065).paint("iron")


@lamp("sidelights")
def sidelights(m, v):
    """Port to the left and starboard to the right, as on any boat."""
    for side, paint in ((1, "paintRed"), (-1, "steamBright")):
        x = side * 0.27
        tint(m.box(0.05, 0.2, 0.17).at(x - side * 0.05, -0.2, OUT - 0.04))
        tint(m.box(0.14, 0.03, 0.17).at(x, -0.02, OUT - 0.04))
        m.box(0.09, 0.14, 0.11).at(x + side * 0.02, -0.17, OUT - 0.03).paint(paint).use("lamp")


@lamp("glowjar")
def glowjar(m, v):
    hook(m)
    m.cylinder(0.08, 0.16, 8).at(SIDE, -0.27, OUT).paint("glimLight").use("glow")
    m.cylinder(0.06, 0.03, 8).at(SIDE, -0.11, OUT).paint("iron")
    tint(m.cylinder(0.075, 0.03, 8).at(SIDE, -0.09, OUT))
    for x, y, z in ((-0.05, -0.2, 0.07), (0.04, -0.15, 0.075), (0.06, -0.23, 0.055)):
        m.box(0.03, 0.03, 0.02).at(SIDE + x, y, OUT + z).paint("sparkWhite").use("glow")


@lamp("pocketmoon")
def pocketmoon(m, v):
    """It hangs beside its string, not from it."""
    hook(m)
    m.ball(0.1, 1).at(SIDE, -0.3, OUT + 0.03).paint("moonWhite").use("glow")
    m.box(0.05, 0.05, 0.03).at(SIDE + 0.03, -0.18, OUT + 0.115).paint("cloudShade")
    tint(m.lathe([(0.15, -0.215), (0.15, -0.185)], 10).at(SIDE, 0, OUT + 0.03))


# ---------------------------------------------------------------- over the head


@over("pie")
def pie(m, v):
    m.lathe([(0.17, -0.1), (0.23, 0.02)], 9).paint("fishSilver")
    m.lathe([(0.24, 0.0), (0.2, 0.08), (0.05, 0.12)], 9).paint("thatch")
    for turn in (0, 90):
        m.box(0.34, 0.03, 0.045).turn(turn + 45).at(0, 0.085, 0).paint("wheat")
    tint(m.box(0.09, 0.05, 0.09).at(0, 0.11, 0))
    # Three curls of steam, in steps.
    for x, z, n in ((-0.1, 0.04, 2), (0.02, -0.08, 3), (0.11, 0.05, 2)):
        for i in range(n):
            m.box(0.035, 0.07, 0.035).at(x + (0.03 if i % 2 else 0), 0.19 + i * 0.07, z).paint("cloudWhite").use("glow")


@over("question")
def question(m, v):
    for x, y, w, h in (
        (-0.13, 0.12, 0.09, 0.1), (0, 0.22, 0.22, 0.09), (0.13, 0.08, 0.09, 0.17),
        (0.05, -0.01, 0.16, 0.09), (0, -0.12, 0.09, 0.13), (0, -0.29, 0.09, 0.09),
    ):
        tint(m.box(w, h, 0.09).at(x, y, 0))


@over("paperboat")
def paperboat(m, v):
    def ring(z, w, low, high):
        return [(-w, high, z), (-w * 0.3, low, z), (w * 0.3, low, z), (w, high, z)]

    m.loft([ring(-0.3, 0.02, -0.02, 0.1), ring(-0.14, 0.12, -0.12, 0.0), ring(0.14, 0.12, -0.12, 0.0), ring(0.3, 0.02, -0.02, 0.1)]).paint("paintWhite")
    m.loft([
        [(-0.03, -0.02, -0.17), (0.03, -0.02, -0.17), (0.03, -0.02, 0.17), (-0.03, -0.02, 0.17)],
        [(-0.004, 0.22, -0.004), (0.004, 0.22, -0.004), (0.004, 0.22, 0.004), (-0.004, 0.22, 0.004)],
    ]).paint("cloudWhite")
    tint(m.box(0.012, 0.09, 0.13).at(0, 0.2, -0.06))
    # The sea it brings along.
    for x, z in ((-0.17, 0.05), (0.18, -0.06), (-0.12, -0.2), (0.13, 0.21)):
        m.box(0.1, 0.04, 0.09).at(x, -0.13, z).paint("paintBlue")


@over("fishidea")
def fishidea(m, v):
    """A light bulb with a tail: whoever is under it has thought of somewhere to fish."""
    m.ball(0.17, 1).scale(1, 0.95, 0.8).at(0, -0.11, 0).paint("lantern").use("lamp")
    m.cylinder(0.075, 0.09, 7, top=0.085).at(0, -0.17, 0).paint("fishSilver")
    m.box(0.12, 0.02, 0.12).at(0, -0.12, 0).paint("iron")
    m.box(0.05, 0.05, 0.03).at(0.07, 0.07, 0.125).paint("voidBlack")
    for s in (-1, 1):
        tint(m.box(0.13, 0.09, 0.05).tilt(z=s * 34).at(-0.2, 0.02 + s * 0.05, 0))
    tint(m.box(0.12, 0.06, 0.05).at(0, 0.2, 0))
    for a in (30, 90, 150):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        m.box(0.035, 0.035, 0.03).at(c * 0.27, 0.05 + s * 0.27, 0).paint("sunGold").use("glow")


@over("sock")
def sock(m, v):
    tint(m.box(0.14, 0.26, 0.13).at(-0.05, -0.04, 0))
    tint(m.box(0.27, 0.13, 0.13).at(0.02, -0.15, 0))
    m.box(0.16, 0.07, 0.15).at(-0.05, 0.19, 0).paint("canvas")
    m.box(0.07, 0.12, 0.14).at(0.13, -0.145, 0).paint("canvas")
    m.box(0.15, 0.035, 0.14).at(-0.05, 0.09, 0).paint("canvas")
    # A hole, where the toe was, and what lives there.
    m.box(0.05, 0.05, 0.02).at(0.06, -0.12, 0.065).paint("voidBlack")
    m.box(0.045, 0.045, 0.045).at(0.2, -0.1, 0).paint("skinLight")
