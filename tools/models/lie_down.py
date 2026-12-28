"""
The Lie-Down of Lanternquay from outside (task 5.52), its keeper, and what its quests leave
there: the painted crab, the bowl on the step, the stove, and the lamps that mean full. And
Jasper Lately, who only came for the evening, standing by the inn, sitting in a boat, and
home again. What is inside is in `inside_lie_down.py`.
"""

from kit import model
from passengers import NECK, case, rider
from townsfolk import FRONT, HEAD, HIP, SEAT, arm, body, eyes, hair_cap, head_of, legs, sitting, skull, townsperson


# --- The shed ---------------------------------------------------------------


@model("lie-down-shed", "buildings")
def shed(m, v):
    """A net shed of slate-blue boards, lower than its neighbours, a pillow for a sign over its door."""
    m.box(4.9, 0.2, 3.5).paint("rockDark")
    m.box(4.6, 2.1, 3.2).at(0, 0.15, 0).paint("stormSlateLight")
    for i in range(12):
        m.box(0.05, 2.0, 0.05).at(-2.2 + i * 0.4, 0.2, 1.6).paint("stormSlate")
    for x in (-2.3, 2.3):
        for z in (-1.6, 1.6):
            m.box(0.18, 2.2, 0.18).at(x, 0.1, z).paint("stormPlankPale")
    m.prism(4.0, 1.5, 5.3).turn(90).at(0, 2.2, 0).paint("thatch")
    for z, y in ((1.62, 2.5), (0.98, 2.98)):
        m.box(5.36, 0.09, 0.14).at(0, y, z).paint("thatchWet")
    m.box(5.4, 0.16, 0.3).at(0, 3.62, 0).paint("thatchWet")
    # The door, in two halves; the upper one stands a hand open.
    m.box(1.1, 1.95, 0.1).at(0, 0.16, 1.6).paint("stormPlankPale")
    m.box(0.92, 0.9, 0.08).at(0, 0.18, 1.64).paint("clothTeal")
    m.box(0.92, 0.84, 0.06).at(0, 1.14, 1.62).paint("voidBlack")
    m.box(0.92, 0.84, 0.07).turn(-24).at(0.05, 1.14, 1.78).paint("clothTeal")
    m.box(0.09, 0.09, 0.06).at(-0.32, 0.86, 1.7).paint("brass")
    for x in (-1.5, 1.5):
        m.box(0.86, 0.7, 0.08).at(x, 0.95, 1.6).paint("stormPlankPale")
        m.box(0.68, 0.52, 0.1).at(x, 1.04, 1.61).paint("window").use("window")
        m.box(0.05, 0.52, 0.12).at(x, 1.04, 1.61).paint("stormPlankPale")
        # Curtains that are drawn by day.
        m.box(0.3, 0.52, 0.11).at(x - 0.19, 1.04, 1.615).paint("canvas")
    # The sign: a pillow on two ropes, and the dent in it.
    m.box(0.08, 0.08, 0.7).at(0, 2.75, 1.95).paint("post")
    for x in (-0.24, 0.24):
        m.box(0.03, 0.2, 0.03).at(x, 2.52, 2.22).paint("rope")
    m.box(0.76, 0.4, 0.2).at(0, 2.14, 2.22).paint("paintWhite").bevel(0.06)
    m.box(0.3, 0.16, 0.04).at(0, 2.26, 2.33).paint("canvas")
    # A row of small boots and a mat.
    m.box(1.2, 0.05, 0.6).at(0, 0, 2.05).paint("fenWood")
    # The lamp by the door, turned low.
    m.box(0.06, 0.06, 0.3).at(0.86, 2.0, 1.75).paint("iron")
    m.box(0.16, 0.2, 0.16).at(0.86, 1.72, 1.86).paint("lantern").use("lamp")
    m.box(0.2, 0.04, 0.2).at(0.86, 1.92, 1.86).paint("iron")
    m.light(0.86, 1.8, 1.9)
    m.stands(4.9, 3.5)


# --- What the quests leave --------------------------------------------------


@model("painted-crab", "quests")
def painted_crab(m, v):
    """A small orange crab under a house with a red roof, its walls newly blue, one drip down the front."""
    for s in (-1, 1):
        for k in range(3):
            m.box(0.22, 0.05, 0.05).turn(s * (k * 24 - 24)).tilt(z=s * 14).at(s * 0.3, 0.02, -0.08 + k * 0.13).paint("coralOrange")
        m.box(0.13, 0.1, 0.18).turn(s * -14).at(s * 0.19, 0.02, 0.36).paint("coralRed").bevel(0.025)
        m.box(0.03, 0.12, 0.03).at(s * 0.07, 0.16, 0.3).paint("coralOrange")
        m.box(0.08, 0.08, 0.07).at(s * 0.07, 0.27, 0.3).paint("paintWhite")
        m.box(0.04, 0.05, 0.03).at(s * 0.07, 0.285, 0.34).paint("eye")
    m.ball(0.2, 1).scale(1.2, 0.55, 0.9).at(0, 0.02, 0.14).paint("coralOrange")
    m.box(0.5, 0.4, 0.44).at(0, 0.14, -0.1).paint("canvasBlue")
    m.prism(0.62, 0.26, 0.56).at(0, 0.54, -0.1).paint("canvasRed")
    m.box(0.1, 0.18, 0.1).at(0.14, 0.62, -0.2).paint("rock")
    m.box(0.14, 0.14, 0.03).at(-0.12, 0.3, 0.125).paint("lampPaper")
    m.box(0.02, 0.14, 0.035).at(-0.12, 0.3, 0.13).paint("paintWhite")
    m.box(0.05, 0.2, 0.03).at(0.14, 0.02, 0.13).paint("fishBlue")
    m.box(0.52, 0.05, 0.46).at(0, 0.14, -0.1).paint("fishBlue")


@model("step-bowl", "quests")
def step_bowl(m, v):
    """A bowl on a folded blanket, for whoever is too tired for the door."""
    m.box(0.62, 0.07, 0.5).paint("blanketBlueLight")
    m.box(0.64, 0.075, 0.08).at(0, 0, 0.12).paint("paintWhite")
    m.lathe([(0.1, 0.07), (0.17, 0.2), (0.14, 0.2), (0.08, 0.1)], 9).paint("canvasRed")
    m.cylinder(0.13, 0.02, 9).at(0, 0.17, 0).paint("poolTurquoise")


@model("lie-stove", "quests")
def rest_stove(m, v):
    """A round stove that came on the afternoon cart, lit, with a kettle on and socks before it."""
    for x in (-0.24, 0.24):
        for z in (-0.2, 0.2):
            m.box(0.07, 0.16, 0.07).at(x, 0, z).paint("iron")
    m.lathe([(0.36, 0.14), (0.42, 0.3), (0.42, 0.86), (0.34, 0.98)], 9).paint("feltRed")
    m.lathe([(0.45, 0.84), (0.45, 0.92)], 9).paint("iron")
    m.cylinder(0.36, 0.05, 9).at(0, 0.97, 0).paint("iron")
    m.box(0.36, 0.28, 0.1).at(0, 0.4, 0.38).paint("iron")
    m.box(0.26, 0.17, 0.08).at(0, 0.45, 0.41).paint("lantern").use("lamp")
    m.light(0, 0.55, 0.6)
    m.cylinder(0.1, 1.9, 8).at(0, 1.0, -0.18).paint("iron")
    for y in (1.5, 2.2):
        m.cylinder(0.125, 0.07, 8).at(0, y, -0.18).paint("brass")
    m.lathe([(0.13, 1.02), (0.15, 1.1), (0.08, 1.2)], 8).at(0.12, 0, 0.1).paint("brass")
    m.box(0.9, 0.04, 0.04).at(0, 0.78, 0.62).paint("trunk")
    for x in (-0.42, 0.42):
        m.box(0.04, 0.8, 0.04).at(x, 0, 0.62).paint("trunk")
    for i, x in enumerate((-0.26, -0.06, 0.2)):
        m.box(0.09, 0.2, 0.04).at(x, 0.6, 0.62).paint(("canvasBlue", "paintWhite", "clothMustard")[i])
        m.box(0.09, 0.07, 0.12).at(x, 0.56, 0.66).paint(("canvasBlue", "paintWhite", "clothMustard")[i])
    m.stands(1.0, 1.1, z=0.1)


@model("full-lamps", "quests", sits="free")
def full_lamps(m, v):
    """A string of small lamps over the door of the shed, a different one for each kind of tired."""
    colours = ("lantern", "lampRose", "lampSky", "lampPaper", "sunGold")
    for i in range(10):
        x = -2.3 + i * 0.511
        y = 2.34 - 0.2 * (1 - ((i % 5) / 2 - 1) ** 2)
        m.box(0.54, 0.025, 0.025).at(x, y + 0.2, 0).paint("rope")
        m.box(0.16, 0.18, 0.16).at(x, y, 0).paint(colours[i % 5]).use("lamp")
        m.box(0.1, 0.04, 0.1).at(x, y + 0.18, 0).paint("iron")
    for x in (-1.4, 1.4):
        m.light(x, 2.3, 0.08)
    m.stands(0.0)


# --- Who is there -----------------------------------------------------------


@townsperson("clementine")
def clementine(m, v):
    """Clementine Doss: a long felt coat, slippers, a pillow under one arm and a finger to her lips."""
    legs(m, "clothGrey", "canvasBlue", leg=0.18)
    m.lathe([(0.35, 0.24), (0.29, HIP + 0.1)], 8).scale(1, 1, 0.76).paint("feltBlue")
    body(m, "feltBlue", 0.54, 0.34, belt="clothMustard")
    m.box(0.6, 0.14, 0.4).at(0, HIP + 0.48, 0).paint("clothMustard")
    for y in (0.2, 0.34):
        m.box(0.06, 0.06, 0.03).at(0, HIP + y, 0.18).paint("paintWhite")
    arm(m, 1, "feltBlue", "skinDark", 0.54, 0.16, forward=8, bend=48, out=-4)
    m.box(0.22, 0.34, 0.56).tilt(z=6).at(0.46, 0.68, 0.08).paint("paintWhite").bevel(0.05)
    m.box(0.23, 0.05, 0.57).tilt(z=6).at(0.46, 0.84, 0.08).paint("canvasBlue")
    hush = arm(m, -1, "feltBlue", "skinDark", 0.54, 0.16, forward=62, bend=92, out=-30, upper=0.26, lower=0.24)
    with hush:
        m.box(0.045, 0.13, 0.045).at(0, -0.36, 0).paint("skinDark")


@head_of("clementine")
def clementine_head(m, v):
    skull(m, "skinDark")
    eyes(m, y=0.26, height=0.06)
    hair_cap(m, "hairGrey", back=0.24)
    m.ball(0.17, 1).at(0, 0.36, -0.2).paint("hairGrey")
    # A sleeping mask, pushed up.
    m.box(HEAD + 0.06, 0.05, 0.48).at(0, 0.41, 0).paint("clothMustard")
    for x in (-0.11, 0.11):
        m.box(0.18, 0.11, 0.04).at(x, 0.38, FRONT + 0.03).paint("clothMustard")


def _evening(m, hip):
    """What he put on for one evening: a plum jacket that has faded where the sun gets to it, and a flower."""
    body(m, "clothPurple", 0.48, 0.3, hip=hip)
    m.box(0.2, 0.44, 0.02).at(0, hip + 0.14, 0.155).paint("paintWhite")
    m.box(0.14, 0.06, 0.03).at(0, hip + 0.5, 0.165).paint("inkRed")
    for s in (-1, 1):
        m.box(0.12, 0.34, 0.03).tilt(z=s * 6).at(s * 0.14, hip + 0.24, 0.16).paint("coralLavender")
    m.ball(0.045, 1).at(0.17, hip + 0.42, 0.18).paint("lampRose")


@townsperson("jasper")
def jasper(m, v):
    """Jasper Lately with one foot turned to go, a hat in one hand, and in the other a small case never unpacked."""
    legs(m, "inkIndigo", "voidBlack", leg=0.16)
    _evening(m, HIP)
    hand = arm(m, 1, "clothPurple", "skinMid", 0.48, 0.14, forward=4, out=6)
    with hand:
        m.box(0.14, 0.28, 0.42).at(0, -0.62, 0.02).paint("bootLeather")
        m.box(0.15, 0.04, 0.43).at(0, -0.46, 0.02).paint("bootLeatherDark")
    up = arm(m, -1, "clothPurple", "skinMid", 0.48, 0.14, forward=30, bend=64, out=-16)
    with up:
        m.cylinder(0.2, 0.03, 9).tilt(x=80).at(0, -0.36, 0.08).paint("inkIndigo")
        m.cylinder(0.13, 0.16, 9).tilt(x=80).at(0, -0.36, 0.1).paint("inkIndigo")


@head_of("jasper")
def jasper_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairDark", back=0.22)
    m.box(0.3, 0.05, 0.05).at(-0.05, 0.42, FRONT).paint("hairDark")
    m.box(0.22, 0.035, 0.04).at(0, 0.13, FRONT + 0.01).paint("hairDark")
    for s in (-1, 1):
        m.box(0.07, 0.03, 0.04).tilt(z=s * -30).at(s * 0.12, 0.14, FRONT + 0.01).paint("hairDark")


@rider("jasper")
def jasper_aboard(m, v):
    """Jasper Lately on his case, his hat held on his knees in both hands, looking to see whether it is late."""
    case(m, "bootLeather", "bootLeatherDark", 0.52, SEAT, 0.32)
    sitting(m, "inkIndigo", "voidBlack", leg=0.16)
    _evening(m, SEAT)
    for s in (-1, 1):
        arm(m, s, "clothPurple", "skinMid", 0.48, 0.14, neck=NECK, forward=36, bend=36, out=-14)
    m.cylinder(0.22, 0.03, 9).at(0, SEAT + 0.17, 0.3).paint("inkIndigo")
    m.cylinder(0.14, 0.17, 9).at(0, SEAT + 0.19, 0.3).paint("inkIndigo")
    m.cylinder(0.147, 0.04, 9).at(0, SEAT + 0.2, 0.3).paint("lampRose")
