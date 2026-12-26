"""
What the tale of Old Daylight brings (task 5.69.4): the egg and who comes out of it, the
light of the lake in a jar, the door of the Honey Mine, and the six who came after the
first three: Honor Hush, Osgood Brimley, Lavinia Shin, Gwendolen Down, Cornelius and Her
Greatness. The people are built as those of `townsfolk.py` are.
"""

import math

from place_old_daylight_folk import slippers
from place_old_daylight_things import thing
from town_folk import skirt
from townsfolk import FRONT, HEAD, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

BED = ("dawnFrond", "dawnCone", "dawnFrondDark")


def bedding(m, count):
    """Ferns that have been turned over every hour, by hand."""
    for i in range(count):
        b = i / count * math.tau
        m.box(0.34, 0.09, 0.16).turn(i * 61).at(math.cos(b) * 0.42, 0, math.sin(b) * 0.42).paint(BED[i % 3])


def egg(m, warm):
    """As high as a knee, with spots of its own."""
    shell, spot = ("emberFilm", "dawnRust") if warm else ("boneOldShade", "boneOldDark")
    one = m.lathe([(0.12, 0.06), (0.32, 0.2), (0.4, 0.44), (0.34, 0.72), (0.18, 0.93), (0, 1.0)], 11).paint(shell)
    if warm:
        one.use("flame")
    for a, y, r in ((20, 0.3, 0.36), (75, 0.6, 0.37), (140, 0.36, 0.38), (200, 0.62, 0.37), (265, 0.3, 0.36), (320, 0.52, 0.39), (100, 0.82, 0.25)):
        b = math.radians(a)
        m.box(0.16, 0.13, 0.06).turn(a).at(math.sin(b) * r, y, math.cos(b) * r).paint(spot)
    bedding(m, 9)


@thing("egg")
def day_egg(m, v):
    """Cold, and grey as a stone. One puts an ear to it."""
    egg(m, False)


@thing("egg-warm")
def day_egg_warm(m, v):
    egg(m, True)


@thing("shell")
def day_shell(m, v):
    """Two halves, and the ferns well trodden."""
    m.lathe([(0.12, 0.06), (0.32, 0.2), (0.4, 0.42), (0.34, 0.42), (0.27, 0.22), (0, 0.12)], 11).paint("emberFilm")
    m.lathe([(0.3, 0), (0.32, 0.14), (0.18, 0.32), (0, 0.38)], 9).tilt(z=74).at(0.86, 0.26, 0.16).paint("emberFilm")
    for i in range(6):
        b = i / 6 * math.tau
        m.pyramid(0.16, 0.12, 0.06).turn(90 - math.degrees(b)).at(math.cos(b) * 0.37, 0.4, math.sin(b) * 0.37).paint("emberFilm")
    bedding(m, 6)


@thing("hatchling")
def day_hatchling(m, v):
    """The thirteenth: knee high, a neck it has not got the hang of, a bit of shell for a hat."""
    m.ball(0.27, 1).scale(1, 0.92, 1.25).at(0, 0.42, 0).paint("mossBlue")
    m.ball(0.2, 1).scale(1, 0.7, 1.3).at(0, 0.32, 0.06).paint("emberFilm")
    for x in (-0.15, 0.15):
        for z in (-0.18, 0.2):
            m.box(0.13, 0.26, 0.14).at(x, 0, z).paint("mossBlueDark")
    m.box(0.15, 0.5, 0.15).tilt(x=16).at(0, 0.5, 0.24).paint("mossBlue")
    m.box(0.3, 0.24, 0.42).bevel(0.05).at(0, 0.94, 0.42).paint("mossBlue")
    m.box(0.24, 0.09, 0.3).at(0, 0.92, 0.5).paint("emberFilm")
    for s in (-1, 1):
        m.box(0.05, 0.11, 0.1).at(s * 0.15, 1.04, 0.46).paint("eye")
        m.box(0.03, 0.04, 0.04).at(s * 0.17, 1.1, 0.48).paint("sparkWhite")
    m.box(0.13, 0.13, 0.34).tilt(x=18).at(0, 0.4, -0.42).paint("mossBlue")
    m.box(0.08, 0.08, 0.2).tilt(x=24).at(0, 0.46, -0.62).paint("mossBlueDark")
    # The hat.
    m.lathe([(0.19, 0), (0.16, 0.09), (0, 0.13)], 8).turn(20).at(0.02, 1.16, 0.38).paint("boneOld")
    for a in (0, 70, 150, 230, 300):
        b = math.radians(a)
        m.pyramid(0.09, -0.06, 0.05).at(0.02 + math.cos(b) * 0.16, 1.17, 0.38 + math.sin(b) * 0.16).paint("boneOld")


@thing("lake-lamp")
def day_lake_lamp(m, v):
    """A jar with the light of the lake in it, on a loop of cord."""
    m.cylinder(0.16, 0.3, 8).paint("emberFilm").use("flame")
    m.box(0.1, 0.2, 0.34).at(0, 0.05, 0).paint("emberWhite").use("flame")
    m.cylinder(0.18, 0.06, 8).at(0, 0.29, 0).paint("canvas")
    for s in (-1, 1):
        m.box(0.03, 0.26, 0.03).tilt(z=s * 30).at(s * 0.13, 0.33, 0).paint("rope")


@thing("kettle-hat")
def day_kettle_hat(m, v):
    """What Mabel's kettle is to wear so that it does not whistle: knitted, with a bobble."""
    m.lathe([(0.27, 0), (0.29, 0.08), (0.24, 0.12)], 9).paint("clothMustard")
    m.lathe([(0.25, 0.1), (0.2, 0.24), (0.08, 0.32), (0, 0.33)], 9).paint("feltRed")
    m.ball(0.09, 1).at(0, 0.37, 0).paint("canvas")


@thing("hat", 3)
def day_hat(m, v):
    """One of the three that got away: straw, felt, and one for the sea."""
    main, band = (("dawnCone", "canvasRed"), ("clothPurple", "sunGold"), ("clothMustard", "clothNavy"))[v]
    m.cylinder(0.36, 0.05, 10).paint(main)
    m.lathe([(0.21, 0.04), (0.2, 0.22), (0.12, 0.27), (0, 0.27)], 9).paint(main)
    m.cylinder(0.22, 0.07, 9).at(0, 0.05, 0).paint(band)


@thing("amber-drop")
def day_amber_drop(m, v):
    """The last piece: a drop as long as a finger, with a wing in it."""
    m.lathe([(0, 0), (0.13, 0.08), (0.17, 0.2), (0.1, 0.38), (0, 0.52)], 9).paint("paneAmber").use("flame")
    m.box(0.16, 0.06, 0.04).tilt(z=34).at(0, 0.2, 0.16).paint("emberWhite")
    m.box(0.04, 0.12, 0.04).at(0, 0.16, 0.17).paint("dawnTrunk")


@thing("mine-door")
def mine_door(m, v):
    """The door of the Honey Mine: posts, a beam, amber light in it, and a tub that nobody has emptied."""
    m.box(2.5, 2.7, 0.9).at(0, 0, -0.5).paint("dawnTrunk")
    for k, colour in enumerate(("dawnRust", "crownGold", "paneAmber")):
        m.box(1.6 - k * 0.36, 2.2 - k * 0.34, 0.06).at(0, 0, -0.03 + k * 0.05).paint(colour).use("flame" if k else "solid")
    for s in (-1, 1):
        m.box(0.28, 2.6, 0.34).tilt(z=s * 3).at(s * 1.02, 0, 0.14).paint("dawnTrunkTop")
        m.rock(0.5).scale(1.2, 1.1, 1).turn(s * 40).at(s * 1.6, 0.05, -0.2).paint("dawnAsh")
    m.box(2.9, 0.32, 0.42).at(0, 2.5, 0.14).paint("dawnTrunkTop")
    # Honey, says the board, in a picture: a drop.
    m.box(0.8, 0.62, 0.08).at(0, 2.72, 0.36).paint("woodPale")
    m.box(0.22, 0.22, 0.06).tilt(z=45).at(0, 2.96, 0.4).paint("paneAmber").use("flame")
    m.box(1.3, 0.04, 0.8).at(0, 0, 0.6).paint("oddGold").use("flame")
    # A lamp by the door, and the tub.
    m.box(0.26, 0.32, 0.26).at(1.34, 1.7, 0.42).use("lamp").paint("lampPaper")
    m.box(0.32, 0.06, 0.32).at(1.34, 2.02, 0.42).paint("iron")
    m.box(0.76, 0.46, 0.6).at(-1.75, 0.16, 0.8).paint("crate")
    for x, z in ((-1.95, 0.7), (-1.6, 0.9), (-1.72, 0.66)):
        m.rock(0.22).at(x, 0.62, z).paint("bellGold").use("flame")
    for x in (-2.05, -1.45):
        m.cylinder(0.15, 0.08, 8).tilt(x=90).at(x, 0.15, 1.12).paint("iron")
    m.light(0, 1.2, 0.8)
    m.stands(2.9, 1.0)


# --- The people ---------------------------------------------------------------------------


@townsperson("honor")
def honor(m, v):
    """She sweeps the ring: a long pale coat, felt slippers, and a broom of ferns."""
    skirt(m, "dawnAshLight", hem=0.12, wide=0.6, deep=0.44)
    slippers(m, "canvas")
    body(m, "dawnAshLight", width=0.52, depth=0.34, belt="dawnFrond")
    m.box(0.12, 0.62, 0.04).at(0.12, HIP - 0.02, 0.18).paint("dawnFrond")
    hand = arm(m, 1, "dawnAshLight", "skinDark", forward=34, bend=58)
    with hand, m.group() as broom:
        m.cylinder(0.035, 1.7, 6).at(0, -0.7, 0).paint("woodPale")
        for i in range(5):
            m.box(0.07, 0.46, 0.05).tilt(z=(i - 2) * 11).at((i - 2) * 0.05, -1.08, 0).paint(("dawnFrond", "ruinMoss")[i % 2])
    broom.at(0, -0.3, 0.32).tilt(x=88)
    arm(m, -1, "dawnAshLight", "skinDark", forward=30, bend=64)


@head_of("honor")
def honor_head(m, v):
    skull(m, "skinDark")
    # Her eyes are half shut, as of one who listens.
    eyes(m, y=0.24, height=0.05)
    hair_cap(m, "hairGrey", back=0.4)
    m.ball(0.16).at(0, 0.58, -0.14).paint("hairGrey")
    m.box(HEAD + 0.06, 0.07, 0.46).at(0, 0.4, 0).paint("dawnFrond")


@townsperson("osgood")
def osgood(m, v):
    """Holds the hats: five of them on one arm, one in the other hand, and none on his head."""
    legs(m, "clothGrey", "clothPurple")
    slippers(m, "clothPurple")
    body(m, "clothPurple", width=0.52, depth=0.34, belt="bootLeather")
    m.box(0.2, 0.5, 0.04).at(0, HIP + 0.06, 0.18).paint("canvas")
    hand = arm(m, 1, "clothPurple", "skinTan", forward=62, bend=30)
    with hand, m.group() as stack:
        for i, colour in enumerate(("clothNavy", "dawnCone", "canvasRed", "clothTeal", "clothGreen")):
            m.cylinder(0.25 - i * 0.008, 0.035, 8).at(0.02 * (-1) ** i, i * 0.115, 0).paint(colour)
            m.cylinder(0.15, 0.1, 7).at(0.02 * (-1) ** i, i * 0.115 + 0.03, 0).paint(colour)
    stack.at(0, -0.26, 0.12).tilt(x=92)
    hand = arm(m, -1, "clothPurple", "skinTan", forward=24, bend=70)
    with hand:
        m.cylinder(0.24, 0.035, 9).tilt(x=90).at(0, -0.38, 0.08).paint("feltRed")
        m.cylinder(0.14, 0.13, 8).tilt(x=90).at(0, -0.38, 0.1).paint("feltRed")


@head_of("osgood")
def osgood_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    # Bald, and combed all the same, with a moustache like the brim of a hat.
    m.box(HEAD + 0.04, 0.16, 0.36).at(0, 0.2, -0.05).paint("hairBrown")
    for x in (-0.12, 0.0, 0.12):
        m.box(0.04, 0.03, 0.4).at(x, 0.48, -0.01).paint("hairBrown")
    m.box(0.42, 0.07, 0.07).at(0, 0.11, FRONT + 0.02).paint("hairBrown")
    for s in (-1, 1):
        m.box(0.07, 0.1, 0.06).at(s * 0.22, 0.14, FRONT + 0.02).paint("hairBrown")


@townsperson("lavinia")
def lavinia(m, v):
    """The painter of one leg: a smock that is mostly paint, a palette, and a brush."""
    skirt(m, "clothNavy", hem=0.2, wide=0.52, deep=0.38)
    slippers(m, "clothTeal")
    body(m, "canvas", width=0.56, depth=0.36)
    m.box(0.62, 0.42, 0.42).at(0, 0.4, 0).paint("canvas")
    for x, y, colour in ((-0.18, 0.52, "dawnFrond"), (0.14, 0.62, "paneAmber"), (0.02, 0.44, "canvasRed"), (-0.1, 0.86, "clothTeal"), (0.2, 0.98, "sunGold"), (0.22, 0.48, "mossBlue")):
        m.box(0.12, 0.1, 0.03).at(x, y, 0.21 if y < 0.8 else 0.18).paint(colour)
    hand = arm(m, 1, "canvas", "skinLight", width=0.56, forward=66, bend=34)
    with hand:
        m.box(0.035, 0.05, 0.42).at(0, -0.36, 0.16).paint("woodPale")
        m.box(0.07, 0.07, 0.1).at(0, -0.37, 0.4).paint("paneAmber")
    hand = arm(m, -1, "canvas", "skinLight", width=0.56, forward=36, bend=54)
    with hand, m.group() as board:
        m.cylinder(0.26, 0.04, 10).paint("woodPale")
        for i, colour in enumerate(("dawnFrond", "paneAmber", "canvasRed", "sunGold", "mossBlue")):
            a = i * 1.1
            m.box(0.08, 0.03, 0.08).at(math.cos(a) * 0.16, 0.04, math.sin(a) * 0.16).paint(colour)
    board.at(0.02, -0.32, 0.14).tilt(x=66)


@head_of("lavinia")
def lavinia_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.13)
    hair_cap(m, "hairGinger", back=0.42)
    for s in (-1, 1):
        m.box(0.14, 0.34, 0.3).at(s * 0.26, 0.02, -0.06).paint("hairGinger")
    m.cylinder(0.3, 0.1, 9).at(0.05, 0.5, 0).paint("canvasRed")
    m.box(0.05, 0.08, 0.05).at(0.05, 0.58, 0).paint("canvasRed")
    # One brush in her hair, and a stroke of gold on her cheek.
    m.box(0.5, 0.035, 0.035).turn(20).at(0.1, 0.42, -0.16).paint("woodPale")
    m.box(0.12, 0.05, 0.02).at(0.14, 0.11, FRONT + 0.01).paint("sunGold")


@townsperson("gwendolen")
def gwendolen(m, v):
    """The nurse of eggs: three shawls one over the other, and an egg in a stocking."""
    skirt(m, "clothTeal", hem=0.1, wide=0.64, deep=0.48, apron="canvas")
    slippers(m, "feltRed")
    body(m, "clothTeal", width=0.54, depth=0.36, belt="canvas")
    for i, colour in enumerate(("lampRose", "clothMustard", "feltRed")):
        y = 1.0 + i * 0.09
        m.box(0.76 - i * 0.07, 0.11, 0.48 - i * 0.03).at(0, y, 0).paint(colour)
        m.pyramid(0.42 - i * 0.06, -0.22, 0.05).at(0, y, 0.25 - i * 0.01).paint(colour)
    for s in (-1, 1):
        arm(m, s, "clothTeal", "skinMid", width=0.56, forward=34, bend=70)
    m.lathe([(0, 0), (0.13, 0.06), (0.17, 0.18), (0.1, 0.36), (0, 0.4)], 9).at(0, 0.72, 0.42).paint("boneOld")
    m.cylinder(0.18, 0.15, 9).at(0, 0.7, 0.42).paint("lampRose")


@head_of("gwendolen")
def gwendolen_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    for x in (-0.16, 0.16):
        m.box(0.09, 0.06, 0.02).at(x, 0.12, FRONT + 0.01).paint("blush")
    hair_cap(m, "hairDark", back=0.3)
    m.box(HEAD + 0.12, 0.2, 0.5).at(0, 0.38, -0.02).paint("feltRed")
    for s in (-1, 1):
        m.box(0.09, 0.4, 0.4).at(s * (HEAD / 2 + 0.03), 0.04, -0.03).paint("feltRed")
    m.box(0.16, 0.09, 0.06).at(0, -0.02, FRONT + 0.02).paint("feltRed")


@townsperson("cornelius")
def cornelius(m, v):
    """Digs in the honey: leather to the knees, a small soft brush for a pick, and a jar that shines."""
    legs(m, "dawnTrunk", "bootLeather")
    slippers(m, "dawnTrunkTop")
    body(m, "dawnRust", width=0.58, depth=0.38, belt="bootLeatherDark")
    m.box(0.46, 0.84, 0.05).at(0, 0.3, 0.21).paint("bootLeather")
    for x, y in ((-0.12, 0.46), (0.13, 0.42)):
        m.box(0.16, 0.14, 0.04).at(x, y, 0.24).paint("dawnTrunkTop")
        m.box(0.07, 0.08, 0.03).at(x, y + 0.12, 0.24).paint("bellGold").use("flame")
    hand = arm(m, 1, "dawnRust", "skinTan", width=0.58, forward=52, bend=40)
    with hand:
        m.cylinder(0.13, 0.24, 8).tilt(x=88).at(0, -0.36, 0.0).paint("paneAmber").use("flame")
        m.cylinder(0.145, 0.05, 8).tilt(x=88).at(0, -0.36, 0.24).paint("canvas")
    hand = arm(m, -1, "dawnRust", "skinTan", width=0.58, forward=14, bend=66)
    with hand:
        m.box(0.05, 0.05, 0.4).at(0, -0.33, 0.12).paint("woodPale")
        m.box(0.12, 0.07, 0.14).at(0, -0.34, 0.36).paint("hairBlond")


@head_of("cornelius")
def cornelius_head(m, v):
    skull(m, "skinTan")
    eyes(m, y=0.24)
    hair_cap(m, "hairBlond", back=0.24)
    beard(m, "hairBlond", 0.18)
    # A miner's cap with a drop of it in front for a lamp, and a loupe pushed up.
    m.lathe([(0.32, 0), (0.33, 0.12), (0.2, 0.26), (0, 0.29)], 9).at(0, 0.38, -0.02).paint("bootLeather")
    m.box(0.4, 0.05, 0.2).at(0, 0.4, 0.28).paint("bootLeather")
    m.ball(0.09, 1).at(0, 0.54, 0.27).paint("paneAmber").use("flame")
    m.box(0.13, 0.13, 0.05).at(-0.17, 0.3, FRONT + 0.05).paint("brass")


@townsperson("greatness")
def greatness(m, v):
    """The stick with the surveyor's other hat on it. What stands on the hat is her head, and all of her."""
    for i in range(5):
        m.box(0.09, 0.2, 0.09).at(0, i * 0.2, 0).paint(("paintWhite", "canvasRed")[i % 2])
    m.box(0.44, 0.05, 0.3).turn(30).paint("woodPale")
    m.cylinder(0.36, 0.05, 10).at(0, 0.94, 0).paint("dawnTrunkTop")
    m.lathe([(0.21, 0.96), (0.2, 1.08), (0.1, 1.1), (0, 1.06)], 9).paint("dawnTrunkTop")
    m.cylinder(0.22, 0.06, 9).at(0, 0.98, 0).paint("canvasRed")


@head_of("greatness")
def greatness_head(m, v):
    """A hand long, wings folded, chin up."""
    m.ball(0.09, 1).scale(1, 1.2, 1.1).at(0, 0.11, 0).paint("clothPurple")
    m.box(0.09, 0.08, 0.05).at(0, 0.07, 0.08).paint("emberFilm")
    m.box(0.12, 0.1, 0.12).at(0, 0.2, 0.05).paint("clothPurple")
    m.box(0.05, 0.05, 0.17).at(0, 0.21, 0.16).paint("sunGold")
    m.box(0.05, 0.06, 0.2).tilt(x=34).at(0, 0.28, -0.04).paint("canvasRed")
    for s in (-1, 1):
        m.box(0.03, 0.04, 0.04).at(s * 0.065, 0.24, 0.07).paint("eye")
        m.box(0.04, 0.2, 0.13).tilt(z=s * -14).at(s * 0.11, 0.05, -0.03).paint("clothTeal")
        m.box(0.03, 0.05, 0.05).at(s * 0.04, 0, 0.03).paint("sunGold")
    m.box(0.04, 0.04, 0.16).tilt(x=20).at(0, 0.06, -0.13).paint("clothPurple")
