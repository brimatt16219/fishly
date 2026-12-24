"""
The people of the small places, built as all townsfolk are (`townsfolk.py`),
and the bobbers and rods that come from there.
"""

from bobbers import bobber
import math

from rods import BUTT, bent, grip, plate, ring_on, rod, round_plate, shaft, stick
from townsfolk import (
    FRONT,
    HEAD,
    HIP,
    LOW_SEAT,
    SEAT,
    TORSO,
    arm,
    body,
    crate,
    eyes,
    hair_cap,
    head_of,
    legs,
    sitting,
    skull,
    townsperson,
)


# --- Windfall Orchard ---------------------------------------------------------


@townsperson("damaris")
def damaris(m, v):
    """Damaris Pomeroy, orchard keeper: a long green skirt, sleeves rolled up, her apron full of apples."""
    m.lathe([(0.34, 0.1), (0.3, 0.45), (0.25, HIP + 0.06)], 9).paint("clothGreen")
    for x in (-0.12, 0.12):
        m.box(0.17, 0.12, 0.3).at(x, 0, 0.06).paint("trunk")
    body(m, "canvas", width=0.54, depth=0.32, belt="crateDark")
    m.box(0.16, 0.56, 0.34).at(-0.2, HIP + 0.05, 0).paint("clothMustard")
    m.box(0.16, 0.56, 0.34).at(0.2, HIP + 0.05, 0).paint("clothMustard")
    # The apron, gathered up in front with what fell this morning.
    m.box(0.46, 0.3, 0.05).at(0, 0.32, 0.27).paint("canvas")
    m.box(0.5, 0.16, 0.24).at(0, 0.62, 0.27).paint("canvas")
    for x, colour in ((-0.15, "paintRed"), (0.01, "coralYellow"), (0.16, "paintRed")):
        m.ball(0.1).at(x, 0.7, 0.29).paint(colour)
    for side in (-1, 1):
        arm(m, side, "canvas", "skinTan", width=0.54, forward=24, bend=62, out=-4)
    # A long pruning hook across her back.
    with m.group() as hook:
        m.cylinder(0.03, 1.5, 5).paint("woodPale")
        m.box(0.26, 0.07, 0.04).at(0.1, 1.46, 0).paint("iron")
    hook.at(-0.42, 0.35, -0.24).tilt(z=-28)


@head_of("damaris")
def damaris_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.08)
    hair_cap(m, "hairGrey", back=0.26)
    # Hair pinned up in a coil, with a sprig still in it.
    m.cylinder(0.17, 0.16, 8, top=0.12).at(0, 0.52, -0.06).paint("hairGrey")
    m.box(0.16, 0.06, 0.08).at(0.2, 0.52, 0.06).turn(30).paint("leavesLight")
    m.box(0.1, 0.06, 0.14).at(0.24, 0.55, 0.0).paint("palmLeaf")
    m.ball(0.06).at(0.14, 0.54, 0.12).paint("paintRed")
    for x in (-0.15, 0.15):
        m.box(0.09, 0.05, 0.03).at(x, 0.14, FRONT).paint("blush")
    m.box(0.12, 0.03, 0.03).at(0, 0.09, FRONT).paint("freckle")


TIB_HIP = 0.42


@townsperson("tib")
def tib(m, v):
    """Tib, a child: a grown-up's waistcoat, one boot, an apple in the hand and another in the pocket."""
    for side in (-1, 1):
        m.box(0.16, TIB_HIP - 0.16, 0.16).at(side * 0.1, 0.16, 0).paint("crateDark")
        m.box(0.12, 0.16, 0.12).at(side * 0.1, 0, 0).paint("skinDark")
    m.box(0.19, 0.24, 0.26).at(0.1, 0, 0.03).paint("trunk")
    m.box(0.13, 0.05, 0.2).at(-0.1, 0, 0.04).paint("skinDark")
    m.box(0.4, 0.42, 0.26).at(0, TIB_HIP, 0).paint("wallBlue")
    for x in (-0.16, 0.16):
        m.box(0.15, 0.56, 0.31).at(x, TIB_HIP - 0.13, 0).paint("canvasRed")
    m.box(0.42, 0.5, 0.05).at(0, TIB_HIP - 0.1, -0.14).paint("canvasRed")
    m.ball(0.08).at(-0.16, 0.42, 0.17).paint("coralYellow")
    arm(m, -1, "wallBlue", "skinDark", width=0.4, thick=0.13, neck=0.84, out=24, upper=0.2, lower=0.2)
    hand = arm(m, 1, "wallBlue", "skinDark", width=0.4, thick=0.13, neck=0.84, forward=62, bend=78, upper=0.2, lower=0.2)
    with hand:
        m.ball(0.1).at(0, -0.36, 0.02).paint("paintRed")


@head_of("tib")
def tib_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.13, width=0.1, y=0.27)
    hair_cap(m, "hairDark", height=0.15, back=0.2)
    for x, y, z in ((-0.17, 0.52, 0.1), (0.02, 0.56, 0.06), (0.18, 0.5, 0.1), (-0.06, 0.53, -0.12), (0.14, 0.53, -0.1)):
        m.ball(0.1).at(x, y - 0.04, z).paint("hairDark")
    # A leaf that has been there all day, and juice down the chin.
    m.box(0.16, 0.03, 0.09).at(0.05, 0.66, 0.05).turn(35).paint("coralOrange")
    m.box(0.14, 0.05, 0.03).at(0, 0.08, FRONT).paint("coralRed")


@bobber("bitten-apple")
def bitten_apple(m, v):
    m.ball(0.19, 2).scale(1.05, 0.95, 1).at(0, -0.14, 0).paint("paintRed")
    # The bites, on the side towards whoever holds the rod.
    m.ball(0.11).at(0.13, 0.0, 0.1).paint("canvas")
    m.ball(0.08).at(0.16, 0.13, 0.02).paint("canvas")
    m.box(0.035, 0.12, 0.035).at(0, 0.2, 0).tilt(z=-14).paint("trunk")
    m.box(0.13, 0.03, 0.07).at(0.08, 0.28, 0).paint("palmLeaf")


# --- Long Legs ----------------------------------------------------------------


@townsperson("ottoline")
def ottoline(m, v):
    """Ottoline Strake, winch-master: arms like mooring posts, a tarred apron, a coil of rope on the shoulder."""
    legs(m, "clothNavy", "eye", leg=0.22)
    body(m, "canvasRed", width=0.66, depth=0.36, belt="eye")
    m.box(0.52, 0.86, 0.05).at(0, 0.28, 0.2).paint("clothGrey")
    m.box(0.2, 0.05, 0.03).at(0, 0.98, 0.23).paint("brass")
    # The rope, over one shoulder and round.
    for y, z in ((0.78, 0.23), (0.9, 0.25), (1.02, 0.24)):
        m.box(0.6, 0.1, 0.08).at(0.02, y, z).tilt(z=34).paint("rope")
    m.box(0.62, 0.3, 0.09).at(0.02, 0.8, -0.22).tilt(z=-34).paint("rope")
    arm(m, -1, "canvasRed", "skinDark", width=0.66, thick=0.21, out=16, bend=30)
    hand = arm(m, 1, "canvasRed", "skinDark", width=0.66, thick=0.21, forward=30, bend=70)
    with hand, m.group() as crank:
        m.box(0.07, 0.07, 0.52).at(0, 0, 0.1).paint("iron")
        m.box(0.07, 0.3, 0.07).at(0, 0, 0.36).paint("iron")
    crank.at(0, -0.36, 0.0)


@head_of("ottoline")
def ottoline_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.09)
    hair_cap(m, "hairDark", height=0.1, back=0.16)
    # A band round the head, its ends flying, and grey at the temples.
    m.box(HEAD + 0.07, 0.11, 0.49).at(0, 0.36, 0).paint("clothMustard")
    m.box(0.09, 0.26, 0.05).at(0.2, 0.18, -0.26).tilt(z=20).paint("clothMustard")
    m.box(0.09, 0.2, 0.05).at(0.08, 0.2, -0.27).tilt(z=-12).paint("clothMustard")
    for x in (-0.255, 0.255):
        m.box(0.04, 0.12, 0.12).at(x, 0.22, 0.08).paint("hairGrey")
        m.ball(0.045).at(x * 1.05, 0.06, 0.02).paint("brass")
    m.box(0.2, 0.05, 0.03).at(0.02, 0.09, FRONT).paint("paintWhite")


@townsperson("abel")
def abel(m, v):
    """Abel Creel, trap weaver, on a box: thin and bent, a withy behind the ear, half a pot on his arm."""
    crate(m, wide=0.44, deep=0.36)
    sitting(m, "crateDark", "trunk", leg=0.16)
    with m.group() as rest:
        body(m, "wallYellow", width=0.44, depth=0.28)
        m.box(0.47, 0.5, 0.31).at(0, HIP + 0.02, 0).paint("clothGreen")
        m.box(0.16, 0.52, 0.02).at(0, HIP + 0.04, 0.165).paint("wallYellow")
        for y, x in ((HIP + 0.1, 0.14), (HIP + 0.1, -0.14)):
            m.box(0.12, 0.12, 0.03).at(x, y, 0.165).paint("fenMoss")
        arm(m, -1, "wallYellow", "skinLight", width=0.44, thick=0.13, forward=22, bend=58)
        hand = arm(m, 1, "wallYellow", "skinLight", width=0.44, thick=0.13, forward=16, bend=52)
        with hand, m.group() as pot:
            m.lathe([(0.12, 0), (0.24, 0.1), (0.26, 0.24)], 8).paint("crate")
            for i in range(6):
                m.box(0.035, 0.34, 0.035).at(0.22 * (1 if i % 2 else -1) * (0.4 + 0.1 * i), 0.2, 0.18 * (1 if i < 3 else -1)).paint("rope")
        pot.at(-0.16, -0.34, 0.12).tilt(x=64)
    rest.at(0, SEAT - HIP, 0)


@head_of("abel")
def abel_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.07)
    # Bald on top, white tufts at the sides, a long moustache, spectacles.
    for x in (-0.25, 0.25):
        m.box(0.09, 0.2, 0.28).at(x, 0.18, -0.06).paint("hairGrey")
        m.ball(0.08).at(x * 1.12, 0.26, -0.12).paint("hairGrey")
    m.box(0.44, 0.16, 0.07).at(0, 0.2, -0.22).paint("hairGrey")
    m.box(0.36, 0.07, 0.05).at(0, 0.1, FRONT + 0.01).paint("hairGrey")
    for x in (-0.19, 0.19):
        m.box(0.07, 0.16, 0.05).at(x, -0.02, FRONT + 0.01).paint("hairGrey")
        m.box(0.17, 0.03, 0.03).at(x * 0.58, 0.29, FRONT + 0.03).paint("brass")
        m.box(0.17, 0.03, 0.03).at(x * 0.58, 0.18, FRONT + 0.03).paint("brass")
    m.box(0.04, 0.04, 0.62).at(0.27, 0.3, 0.08).tilt(x=12).paint("woodPale")


@townsperson("una")
def una(m, v):
    """Una Halyard, fish buyer: a sou'wester yellow coat, sleeves up, a fish in one hand and a coin in the other."""
    legs(m, "clothTeal", "clothMustard", leg=0.2)
    body(m, "paintWhite", width=0.52, depth=0.3)
    for x in (-0.2, 0.2):
        m.box(0.17, 0.92, 0.36).at(x, 0.36, 0).paint("clothMustard")
    m.box(0.56, 0.92, 0.09).at(0, 0.36, -0.16).paint("clothMustard")
    for y in (0.62, 0.82, 1.02):
        m.box(0.06, 0.06, 0.03).at(0.13, y, 0.19).paint("brass")
    hand = arm(m, 1, "clothMustard", "skinMid", width=0.54, thick=0.17, forward=52, bend=54)
    with hand:
        m.ball(0.1).scale(0.6, 2.2, 1.1).at(0, -0.6, 0.02).paint("fishSilver")
        m.box(0.03, 0.12, 0.16).at(0, -0.68, 0.02).paint("fishBlue")
    hand = arm(m, -1, "clothMustard", "skinMid", width=0.54, thick=0.17, forward=30, bend=80)
    with hand:
        m.cylinder(0.07, 0.03, 8).tilt(x=90).at(0, -0.36, 0.05).paint("brass")


@head_of("una")
def una_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.11)
    hair_cap(m, "hairGinger", back=0.22)
    for x in (-0.24, 0.24):
        for i in range(2):
            m.ball(0.1).at(x, 0.0 - i * 0.13, -0.06).paint("hairGinger")
    # The hat, its brim long behind.
    m.lathe([(0.36, 0), (0.33, 0.05)], 9).at(0, 0.42, -0.04).scale(1, 1, 1.15).paint("clothMustard")
    m.cylinder(0.27, 0.2, 9, top=0.2).at(0, 0.45, 0).paint("clothMustard")
    m.box(0.4, 0.04, 0.2).at(0, 0.37, -0.34).tilt(x=-20).paint("clothMustard")
    m.box(0.16, 0.04, 0.03).at(0.03, 0.09, FRONT).paint("freckle")
    for x in (-0.12, 0.14):
        m.box(0.05, 0.03, 0.03).at(x, 0.16, FRONT).paint("freckle")


@townsperson("midge")
def midge(m, v):
    """Midge, a child, on a low box by the hole: a cork belt, a jumper to the knees, a string going down."""
    crate(m, wide=0.4, high=LOW_SEAT, deep=0.32)
    sitting(m, "wallBlue", "paintRed", seat=LOW_SEAT, leg=0.14, out=0.24, bare="skinTan")
    with m.group() as rest:
        m.box(0.44, 0.54, 0.29).at(0, 0.3, 0).paint("wallBlue")
        for y in (0.38, 0.52):
            m.box(0.45, 0.05, 0.3).at(0, y, 0).paint("paintWhite")
        for x in (-0.18, -0.06, 0.06, 0.18):
            m.box(0.1, 0.13, 0.36).at(x, 0.62, 0).paint("crate")
        m.box(0.46, 0.04, 0.37).at(0, 0.66, 0).paint("canvasRed")
        arm(m, 1, "wallBlue", "skinTan", width=0.44, thick=0.13, neck=0.84, out=18, upper=0.2, lower=0.2)
        hand = arm(m, -1, "wallBlue", "skinTan", width=0.44, thick=0.13, neck=0.84, forward=70, bend=20, upper=0.2, lower=0.2)
        with hand:
            m.box(0.2, 0.07, 0.07).at(0, -0.24, 0).paint("woodPale")
    rest.at(0, LOW_SEAT - 0.32, 0)


@head_of("midge")
def midge_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.13, width=0.1)
    # Hair in a mop that has not been asked.
    hair_cap(m, "hairBlond", height=0.16, back=0.32)
    for x, z in ((-0.18, 0.18), (0.0, 0.2), (0.18, 0.18), (-0.24, -0.02), (0.24, -0.02)):
        m.box(0.13, 0.13, 0.1).at(x, 0.36, z).turn(x * 60).paint("hairBlond")
    m.ball(0.11).at(0.05, 0.54, -0.05).paint("hairBlond")
    for x in (-0.15, 0.15):
        m.box(0.08, 0.05, 0.03).at(x, 0.15, FRONT).paint("blush")
    m.box(0.07, 0.06, 0.03).at(-0.04, 0.07, FRONT).paint("paintWhite")


@bobber("little-keg")
def little_keg(m, v):
    m.lathe([(0.12, -0.16), (0.17, -0.02), (0.17, 0.06), (0.12, 0.2)], 8).paint("barrel")
    for y in (-0.09, 0.1):
        m.cylinder(0.165, 0.045, 8).at(0, y, 0).paint("iron")
    m.box(0.07, 0.07, 0.07).at(0, 0.18, 0).paint("canvasRed")
    m.box(0.05, 0.05, 0.1).at(0, 0.0, 0.18).paint("brass")


@bobber("plumb-bell")
def plumb_bell(m, v):
    m.lathe([(0.2, -0.08), (0.16, 0.02), (0.12, 0.16), (0.05, 0.24)], 9).paint("brass")
    m.cylinder(0.21, 0.04, 9).at(0, -0.1, 0).paint("sunGold")
    m.ball(0.06).at(0, -0.2, 0).paint("iron")
    m.box(0.12, 0.05, 0.05).at(0, 0.24, 0).paint("canvasRed")
    m.box(0.04, 0.1, 0.04).at(0, 0.28, 0).paint("rope")


@rod("derrick-rod")
def derrick(m, v):
    """The arm of a small crane: a spar, the post that stays it, a drum as big as a fist, and a hook at its end."""
    shaft(m, 0.062, 0.045, ["plankDark", "trunk"], z0=-0.2, pieces=6, sides=5)
    # The post, and the stays from its head to both ends.
    stick(m, (0.44, 0), (0.44, 0.42), "canvasRed", 0.062)
    m.box(0.12, 0.08, 0.12).at(0, 0.38, 0.44).paint("iron")
    stick(m, (0.44, 0.41), (1.08, 0.22), "rope", 0.046)
    stick(m, (1.08, 0.22), (1.7, 0.03), "rope", 0.046)
    stick(m, (0.44, 0.41), (0.02, 0.05), "rope", 0.046)
    # The drum, with far more line on it than anybody needs, and a crank.
    with m.group() as drum:
        m.cylinder(0.14, 0.18, 8).at(0, -0.09, 0).paint("rope")
        for y in (-0.12, 0.08):
            m.cylinder(0.17, 0.04, 8).at(0, y, 0).paint("canvasRed")
        m.box(0.05, 0.12, 0.05).at(0.09, 0.12, 0).paint("iron")
    drum.tilt(z=90).at(0, -0.17, 0.2)
    # The wheel, and what hangs from it when it lifts no fish.
    round_plate(m, 1.62, -0.05, 0.1, "brass", 0.09, 8)
    stick(m, (1.54, -0.06), (1.54, -0.26), "rope", 0.046)
    bent(m, [(1.54, -0.26), (1.44, -0.32), (1.47, -0.43), (1.59, -0.43), (1.63, -0.34)], "iron", 0.05)
    m.box(0.1, 0.1, 0.12).at(0, -0.05, -0.24).paint("iron")


# --- Mothwick Wood ------------------------------------------------------------


@townsperson("eudora")
def eudora(m, v):
    """Eudora Wane, keeper of the lamps: tall, in a long dusk-blue gown with wide sleeves, a paper lamp on a stick."""
    m.lathe([(0.36, 0.0), (0.31, 0.4), (0.24, HIP + 0.1)], 9).paint("clothPurple")
    m.cylinder(0.375, 0.07, 9).at(0, 0.02, 0).paint("sunGold")
    body(m, "clothPurple", width=0.46, depth=0.28)
    m.box(0.16, TORSO, 0.03).at(0, HIP, 0.15).paint("mothDusk")
    m.box(0.5, 0.12, 0.32).at(0, HIP + 0.02, 0).paint("sunGold")
    # A shawl of moth wings, laid over the shoulders.
    for side in (-1, 1):
        m.pyramid(0.46, 0.4, 0.12).tilt(x=180, z=side * 16).at(side * 0.2, HIP + TORSO + 0.03, -0.12).paint("lampSky")
        m.box(0.3, 0.1, 0.34).at(side * 0.16, HIP + TORSO - 0.05, 0).paint("lampSky")
        m.box(0.07, 0.07, 0.03).at(side * 0.2, HIP + 0.36, 0.17).paint("sunGold")
    left = arm(m, 1, "clothPurple", "skinLight", width=0.46, thick=0.14, forward=20, bend=52, out=6)
    with left:
        m.box(0.2, 0.16, 0.22).at(0, -0.14, -0.02).paint("mothDusk")
    hand = arm(m, -1, "clothPurple", "skinLight", width=0.46, thick=0.14, forward=48, bend=36, out=4)
    with hand:
        m.box(0.2, 0.16, 0.22).at(0, -0.14, -0.02).paint("mothDusk")
        with m.group() as lamp:
            m.box(0.05, 0.9, 0.05).paint("birchBark")
            m.box(0.03, 0.12, 0.03).at(0, 0.8, 0.05).paint("rope")
            m.lathe([(0.07, 0), (0.15, 0.08), (0.15, 0.2), (0.07, 0.28)], 8).at(0, 0.5, 0.18).paint("lampPaper").use("lamp")
            m.box(0.05, 0.05, 0.2).at(0, 0.8, 0.09).paint("birchBark")
        lamp.at(0, -0.34, 0).tilt(x=82)
    m.light(-0.2, 1.1, 0.6)


@head_of("eudora")
def eudora_head(m, v):
    skull(m, "skinLight")
    # Eyes nearly shut.
    for x in (-0.11, 0.11):
        m.box(0.11, 0.04, 0.03).at(x, 0.23, FRONT).paint("eye")
        m.box(0.09, 0.05, 0.03).at(x * 1.3, 0.13, FRONT).paint("lampRose")
    # Long white hair, parted, with two moths asleep in it.
    hair_cap(m, "paintWhite", height=0.12, back=0.62)
    for x in (-0.255, 0.255):
        m.box(0.09, 0.56, 0.2).at(x, -0.14, -0.04).paint("paintWhite")
    m.box(0.05, 0.03, 0.46).at(0, 0.53, 0).paint("ivoryDark")
    for x, y, colour in ((0.2, 0.48, "sunGold"), (-0.24, 0.36, "mothDusk")):
        for side in (-1, 1):
            m.pyramid(0.15, 0.16, 0.04).tilt(x=-60, z=side * 62).at(x + side * 0.03, y + 0.06, 0.1).paint(colour)
        m.box(0.04, 0.04, 0.14).at(x, y + 0.08, 0.1).paint("ivoryLight")


@bobber("moth-lamp")
def moth_lamp(m, v):
    m.cylinder(0.12, 0.05, 8).at(0, -0.06, 0).paint("hairDark")
    m.lathe([(0.1, 0), (0.18, 0.09), (0.18, 0.2), (0.1, 0.3)], 9).at(0, -0.02, 0).paint("lampPaper").use("lamp")
    m.cylinder(0.105, 0.04, 8).at(0, 0.27, 0).paint("canvasRed")
    for side in (-1, 1):
        m.pyramid(0.16, 0.18, 0.04).tilt(x=-20, z=side * 70).at(side * 0.03, 0.18, 0.18).paint("mothDusk")
    m.box(0.035, 0.09, 0.035).at(0, 0.3, 0).paint("rope")


@rod("mothwing-rod")
def mothwing(m, v):
    """A thin birch wand, and a great pale moth that has settled at the end of it and may stay."""
    shaft(m, 0.05, 0.042, ["birchBark", "birchBark", "lampSky"], pieces=6, sides=5)
    for z in (0.42, 0.74):
        ring_on(m, z, "hairDark", 0.056, 0.05, 5)
    grip(m, "clothPurple", 0.058)
    ring_on(m, BUTT, "sunGold", 0.07, 0.06)
    # Its body, and feelers like small ferns.
    m.ball(0.1).scale(1, 0.9, 2.1).at(0, -0.09, 1.3).paint("lampPaper")
    m.ball(0.08).at(0, -0.08, 1.54).paint("mothDusk")
    # Four wings, spread as on a wall at night, and leaning out a little on either side.
    front = [(1.2, 0.03), (1.48, 0.03), (1.7, 0.36), (1.62, 0.48), (1.36, 0.42), (1.2, 0.18)]
    back = [(1.02, 0.03), (1.2, 0.03), (1.18, 0.24), (1.04, 0.4), (0.86, 0.34), (0.84, 0.14)]
    for side in (-1, 1):
        with m.group() as wings:
            plate(m, [(z, side * y) for z, y in front], "mothDusk", 0.06)
            plate(m, [(z, side * y) for z, y in back], "lampSky", 0.06)
            for z, y, r in ((1.5, 0.3, 0.08), (1.02, 0.24, 0.07)):
                round_plate(m, z, side * y, r, "sunGold", 0.09, 6)
        wings.tilt(z=-14)
        stick(m, (1.56, side * 0.03), (1.76, side * 0.16), "hairDark", 0.046, 0.04)
    with m.group() as whole:
        m.cylinder(0.1, 0.11, 8).at(0, -0.055, 0).paint("sunGold")
        m.cylinder(0.06, 0.15, 6).at(0, -0.075, 0).paint("clothPurple")
    whole.tilt(z=90).at(0, -0.13, 0.2)
