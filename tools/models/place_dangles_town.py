"""
The rest of the Dangles (task 5.68.3): the people of First Bite, what they have about them,
the two rooms within, the garden that was let go, and the rods. And the Small Tug (task
5.68.4), in the pieces the page moves it with (apps/client/src/hunts/SmallTug.ts), with
what it leaves with whoever has landed it often.
"""

import math

from hunts import piece
from insides import Room, boards
from kit import model
from near_kit import ring
from place_dangles import ABOVE, sea, thing
from place_kitehook_bluff import rod_of
from rods import TIP, around, bent, grip, plate, reel, ring_on, rod, shaft, stick
from townsfolk import FRONT, HEAD, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

# --- The people ----------------------------------------------------------------------


@townsperson("gethin")
def gethin(m, v):
    """Gethin Slack: a gardener's apron with nothing to garden, and the end of a rope in both hands."""
    legs(m, "fenRoot", "bootLeather")
    body(m, "meadowDark", 0.52, 0.32, belt="bootLeatherDark")
    m.box(0.42, 0.5, 0.05).at(0, HIP - 0.24, 0.18).paint("canvas")
    m.box(0.16, 0.12, 0.05).at(0.08, HIP - 0.04, 0.21).paint("crateDark")
    arm(m, 1, "meadowDark", "skinTan", 0.52, forward=46, bend=50)
    arm(m, -1, "meadowDark", "skinTan", 0.52, forward=30, bend=60)
    rod_of(m, (0.3, 0.98, 0.44), (-0.32, 0.86, 0.4), 0.05, "rope")
    rod_of(m, (-0.32, 0.86, 0.4), (-0.42, 0.06, 0.42), 0.05, "rope")
    m.lathe([(0.24, 0), (0.24, 0.1), (0.1, 0.1), (0.1, 0)], 8).at(-0.46, 0, 0.4).paint("rope")


@head_of("gethin")
def gethin_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.07)
    hair_cap(m, "hairGrey", 0.1, 0.3)
    beard(m, "hairGrey", 0.08)
    m.lathe([(0.46, 0.4), (0.44, 0.45), (0.26, 0.47), (0.24, 0.62), (0.0, 0.66)], 10).paint("wheat")


@townsperson("ophelia")
def ophelia(m, v):
    """Ophelia Gramm: a red striped skirt, sleeves rolled up, a plump fish held out at arm's length, about to be let go."""
    legs(m, "clothNavy", "bootLeatherDark")
    m.lathe([(0.42, HIP - 0.42), (0.28, HIP + 0.02)], 8).paint("canvasRed")
    m.lathe([(0.44, HIP - 0.42), (0.42, HIP - 0.3)], 8).paint("paintWhite")
    body(m, "paintWhite", 0.52, 0.32, belt="clothNavy")
    arm(m, 1, "paintWhite", "skinDark", 0.52, forward=84)
    arm(m, -1, "paintWhite", "skinDark", 0.52, forward=20, bend=80)
    # The watch she does not need.
    m.cylinder(0.09, 0.05, 8).tilt(x=90).at(-0.3, 0.98, 0.34).paint("bellGold")
    m.ball(0.18, 1).scale(0.8, 1, 0.9).at(0.33, 0.96, 0.72).paint("paneTeal")
    m.box(0.05, 0.14, 0.2).at(0.33, 1.12, 0.72).paint("poolDeep")


@head_of("ophelia")
def ophelia_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairDark", 0.14, 0.34)
    m.ball(0.17, 1).at(0, 0.6, -0.08).paint("hairDark")
    m.box(HEAD + 0.08, 0.07, 0.48).at(0, 0.4, 0).paint("parasolRed")


@townsperson("florian")
def florian(m, v):
    """Florian Tugg: a yellow waistcoat full of floats, rolled sleeves, and a half-made rod that will not lie down."""
    legs(m, "clothTeal", "bootLeather")
    body(m, "wallYellow", 0.5, 0.3, belt="bootLeatherDark")
    for x in (-0.15, 0.15):
        for y in (0.86, 1.06):
            m.ball(0.06).at(x, y, 0.18).paint("parasolRed" if (x > 0) == (y > 1) else "paintWhite")
    arm(m, -1, "paintWhite", "skinLight", 0.5, forward=26, bend=40)
    right = arm(m, 1, "paintWhite", "skinLight", 0.5, forward=60, bend=40)
    with right:
        m.box(0.05, 2.1, 0.05).at(0, -1.0, 0).paint("woodPale")
        for y in (-0.5, 0.2, 0.7):
            m.box(0.09, 0.05, 0.09).at(0, y, 0).paint("bellGold")


@head_of("florian")
def florian_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.12)
    hair_cap(m, "hairGinger", 0.12, 0.2)
    # It stands up. Everything here does.
    for x, tall in ((-0.14, 0.2), (0.0, 0.3), (0.14, 0.22)):
        m.box(0.12, tall, 0.16).tilt(z=-x * 60).at(x, 0.5, 0).paint("hairGinger")
    m.box(0.14, 0.05, 0.04).at(0, 0.09, FRONT).paint("eye")


@townsperson("prudence")
def prudence(m, v):
    """Prudence Ballast: as wide as she is high, stones in both pockets, and a weight held out to whoever is thin."""
    legs(m, "stormSlateDark", "iron", leg=0.24)
    m.box(0.82, 0.5, 0.56).at(0, HIP - 0.4, 0).paint("clothPurple")
    body(m, "clothPurple", 0.74, 0.5, belt="iron")
    for s in (-1, 1):
        m.box(0.26, 0.24, 0.16).at(s * 0.26, HIP - 0.26, 0.3).paint("clothNavy")
        m.rock(0.11, 0.2).at(s * 0.26, HIP + 0.02, 0.3).paint("rockLight")
    arm(m, 1, "clothPurple", "skinLight", 0.74, forward=60, bend=40)
    arm(m, -1, "clothPurple", "skinLight", 0.74, forward=60, bend=40)
    m.lathe([(0.2, 0.86), (0.2, 1.06), (0.1, 1.14), (0.0, 1.16)], 8).at(0, 0, 0.56).paint("iron")
    m.box(0.16, 0.06, 0.05).at(0, 1.18, 0.56).paint("brass")


@head_of("prudence")
def prudence_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.08)
    hair_cap(m, "hairGrey", 0.12, 0.3)
    # A hat, and the stone that keeps it there.
    m.lathe([(0.42, 0.4), (0.42, 0.46), (0.26, 0.48), (0.26, 0.62)], 8).paint("clothNavy")
    m.rock(0.22, 0.16).at(0, 0.7, 0).paint("rock")


@townsperson("celestine")
def celestine(m, v):
    """Celestine Whisk: white from top to toe, a bowl on her arm with a cloud in it, and the whisk that made it."""
    legs(m, "paintWhite", "canvasBlue")
    body(m, "cloudWhite", 0.52, 0.32, belt="paintBlue")
    m.box(0.44, 0.56, 0.05).at(0, HIP - 0.3, 0.18).paint("wallBlue")
    arm(m, 1, "cloudWhite", "skinMid", 0.52, forward=54, bend=70)
    left = arm(m, -1, "cloudWhite", "skinMid", 0.52, forward=40, bend=70)
    with left:
        m.box(0.04, 0.3, 0.04).at(0, -0.86, 0).paint("iron")
        m.ball(0.09).scale(1, 1.6, 1).at(0, -0.96, 0).paint("fishSilver")
    m.lathe([(0.1, 0.8), (0.24, 0.9), (0.28, 1.04), (0.24, 1.04), (0.0, 0.96)], 9).at(0.26, 0, 0.44).paint("canvasBlue")
    for x, z, r in ((0.2, 0.42, 0.13), (0.34, 0.46, 0.12), (0.27, 0.36, 0.11)):
        m.ball(r, 1).at(x, 1.1, z).paint("sparkWhite")


@head_of("celestine")
def celestine_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairBrown", 0.1, 0.24)
    m.cylinder(0.27, 0.16, 9).at(0, 0.44, 0).paint("paintWhite")
    for x, y, z in ((-0.12, 0.68, 0), (0.12, 0.7, 0.04), (0, 0.74, -0.1)):
        m.ball(0.18, 1).at(x, y, z).paint("cloudWhite")


@townsperson("stopover")
def stopover(m, v):
    """Stopover, a goose no higher than a chair: orange feet, a grey back, a scarf for the journey, and a label round one leg."""
    for s in (-1, 1):
        m.box(0.05, 0.26, 0.05).at(s * 0.1, 0.02, 0.02).paint("coralOrange")
        m.box(0.14, 0.04, 0.22).at(s * 0.1, 0, 0.07).paint("coralOrange")
    m.box(0.12, 0.08, 0.03).at(0.1, 0.12, 0.06).paint("lampPaper")
    m.ball(0.3, 1).scale(0.8, 0.72, 1.2).at(0, 0.46, -0.06).paint("dustWhite")
    for s in (-1, 1):
        m.ball(0.24, 1).scale(0.34, 0.6, 1.3).at(s * 0.22, 0.5, -0.12).paint("dustShade")
    m.box(0.22, 0.08, 0.24).tilt(x=20).at(0, 0.54, -0.44).paint("rockDark")
    m.cylinder(0.1, 0.4, 7, 0.08).at(0, 0.5, 0.2).paint("dustWhite")
    m.lathe([(0.15, 0.68), (0.16, 0.76), (0.12, 0.82)], 8).at(0, 0, 0.2).paint("canvasRed")
    m.box(0.08, 0.26, 0.05).at(0.1, 0.46, 0.32).paint("canvasRed")


@head_of("stopover")
def stopover_head(m, v):
    m.ball(0.14, 1).scale(0.9, 1, 1.1).at(0, 0.08, 0.2).paint("dustWhite")
    m.box(0.12, 0.08, 0.2).at(0, 0.02, 0.38).paint("coralOrange")
    for s in (-1, 1):
        m.box(0.03, 0.05, 0.05).at(s * 0.12, 0.1, 0.26).paint("eye")
    # A flying cap. One never knows.
    m.box(0.2, 0.09, 0.24).at(0, 0.17, 0.17).paint("bootLeather")
    m.box(0.22, 0.05, 0.05).at(0, 0.18, 0.3).paint("brass")


@townsperson("evander")
def evander(m, v):
    """Evander Drop: a post bag on a strap, short trousers, and a letter with a stone tied to it, held out over nothing."""
    legs(m, "skinTan", "bootLeatherDark")
    m.box(0.5, 0.26, 0.34).at(0, HIP - 0.2, 0).paint("clothNavy")
    body(m, "paintRed", 0.5, 0.3, belt="brass")
    m.box(0.1, 0.76, 0.34).tilt(z=32).at(0, HIP - 0.06, 0.0).paint("bootLeather")
    m.box(0.22, 0.4, 0.46).at(-0.4, HIP - 0.2, 0).paint("bootLeather")
    for z in (-0.1, 0.02, 0.12):
        m.box(0.14, 0.16, 0.03).tilt(x=z * 50).at(-0.4, HIP + 0.16, z).paint("lampPaper")
    arm(m, 1, "paintRed", "skinTan", 0.5, forward=82)
    arm(m, -1, "paintRed", "skinTan", 0.5, forward=10, out=20, bend=30)
    m.box(0.26, 0.18, 0.03).at(0.32, 0.94, 0.7).paint("lampPaper")
    m.rock(0.08, 0.2).at(0.32, 0.8, 0.7).paint("rockLight")


@head_of("evander")
def evander_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.11)
    hair_cap(m, "hairBrown", 0.1, 0.2)
    m.cylinder(0.28, 0.16, 9).at(0, 0.43, 0).paint("paintRed")
    m.box(0.4, 0.04, 0.2).at(0, 0.42, 0.28).paint("clothNavy")
    m.box(0.12, 0.1, 0.03).at(0, 0.48, 0.28).paint("brass")


@townsperson("lark")
def lark(m, v):
    """Lark Merriweather: her wedding dress already, all sail, boots under it, and a rod over the shoulder."""
    legs(m, "bootLeather", "bootLeather")
    m.lathe([(0.62, HIP - 0.5), (0.5, HIP - 0.24), (0.26, HIP + 0.04)], 10).paint("cloudWhite")
    m.lathe([(0.64, HIP - 0.5), (0.61, HIP - 0.4)], 10).paint("wallPink")
    body(m, "cloudWhite", 0.46, 0.28, belt="wallPink")
    arm(m, -1, "cloudWhite", "skinMid", 0.46, forward=20, bend=30)
    right = arm(m, 1, "cloudWhite", "skinMid", 0.46, forward=36, bend=90)
    rod_of(m, (0.32, 0.9, 0.4), (0.36, 2.1, -0.7), 0.035, "woodPale")
    m.cylinder(0.08, 0.06, 8).tilt(z=90).at(0.32, 0.96, 0.32).paint("bellGold")


@head_of("lark")
def lark_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.12)
    hair_cap(m, "hairDark", 0.12, 0.42)
    for i in range(6):
        a = i / 6 * math.tau
        m.ball(0.07).at(math.sin(a) * 0.24, 0.48, math.cos(a) * 0.22).paint(("parasolRed", "lampYellow", "paintWhite")[i % 3])
    m.box(0.4, 0.5, 0.05).tilt(x=14).at(0, 0.02, -0.3).paint("cloudWhite")


@townsperson("cassius")
def cassius(m, v):
    """Cassius Hammock: a nightshirt with a waistcoat over it, a lamp, and more rope than one guest needs."""
    legs(m, "canvas", "feltBlue")
    m.box(0.56, 0.5, 0.38).at(0, HIP - 0.42, 0).paint("canvas")
    body(m, "canvas", 0.52, 0.32)
    for s in (-1, 1):
        m.box(0.2, 0.44, 0.36).at(s * 0.17, HIP + 0.02, 0).paint("clothGreen")
    # A coil over one shoulder and round the other hip.
    m.box(0.12, 0.84, 0.42).tilt(z=-36).at(0.0, HIP - 0.12, 0).paint("rope")
    arm(m, 1, "canvas", "skinLight", 0.52, forward=54, bend=36)
    arm(m, -1, "canvas", "skinLight", 0.52, forward=30, bend=70)
    m.box(0.18, 0.24, 0.18).at(0.34, 0.72, 0.52).paint("lantern").use("window")
    for y in (0.7, 0.96):
        m.box(0.22, 0.04, 0.22).at(0.34, y, 0.52).paint("iron")


@head_of("cassius")
def cassius_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.06)
    hair_cap(m, "hairBrown", 0.08, 0.2)
    beard(m, "hairBrown", 0.06)
    # A nightcap, tied on.
    m.lathe([(0.3, 0.4), (0.29, 0.5), (0.18, 0.7), (0.0, 0.86)], 8).paint("canvasBlue")
    m.ball(0.08).at(0.0, 0.88, 0).paint("paintWhite")
    for s in (-1, 1):
        m.box(0.03, 0.4, 0.05).at(s * 0.27, 0.02, 0.05).paint("rope")


@townsperson("eudoxia")
def eudoxia(m, v):
    """Eudoxia Loft: a long green coat, a book with drawings of hats, and a glass that only looks down."""
    legs(m, "clothGrey", "bootLeatherDark")
    m.lathe([(0.4, HIP - 0.42), (0.3, HIP + 0.02)], 8).paint("clothTeal")
    body(m, "clothTeal", 0.52, 0.32, belt="brass")
    m.box(0.36, 0.14, 0.36).at(0, 1.16, 0).paint("boxWoodLight")
    left = arm(m, -1, "clothTeal", "skinDark", 0.52, forward=40, bend=70)
    with left:
        m.box(0.08, 0.4, 0.3).at(0, -0.72, 0.08).paint("lampPaper")
        m.box(0.03, 0.44, 0.34).at(-0.06, -0.74, 0.08).paint("inkIndigo")
    arm(m, 1, "clothTeal", "skinDark", 0.52, forward=70, bend=40)
    rod_of(m, (0.34, 1.16, 0.42), (0.34, 0.76, 0.76), 0.08, "brass")


@head_of("eudoxia")
def eudoxia_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairGrey", 0.12, 0.36)
    m.ball(0.14, 1).at(0, 0.58, -0.1).paint("hairGrey")
    for x in (-0.12, 0.12):
        m.box(0.17, 0.14, 0.03).at(x, 0.15, FRONT + 0.02).paint("bellGold")
        m.box(0.11, 0.08, 0.03).at(x, 0.18, FRONT + 0.04).paint("window")


@townsperson("altus")
def altus(m, v):
    """Keeper Altus: robes of white and pale blue, very upright, and one finger that points down."""
    legs(m, "paintWhite", "canvas")
    m.lathe([(0.46, 0.08), (0.36, HIP), (0.28, HIP + 0.1)], 9).paint("cloudWhite")
    body(m, "cloudWhite", 0.52, 0.34, belt="paintBlue")
    m.box(0.2, 1.02, 0.05).at(0, 0.16, 0.36).paint("wallBlue")
    m.box(0.62, 0.12, 0.42).at(0, 1.16, 0).paint("paintBlue")
    # The one that people do not understand.
    arm(m, 1, "cloudWhite", "skinTan", 0.52, forward=34, out=12)
    m.box(0.05, 0.16, 0.05).at(0.42, 0.6, 0.36).paint("skinTan")
    arm(m, -1, "cloudWhite", "skinTan", 0.52, forward=30, bend=90)
    m.cylinder(0.05, 0.3, 6).at(-0.2, 1.02, 0.4).paint("ivoryLight")
    m.box(0.05, 0.1, 0.05).at(-0.2, 1.32, 0.4).paint("lantern").use("flame")


@head_of("altus")
def altus_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.06)
    beard(m, "dustWhite", 0.26)
    m.lathe([(0.3, 0.38), (0.32, 0.5), (0.2, 0.52), (0.0, 0.54)], 9).paint("paintBlue")
    # A small hook on it, the right way up.
    rod_of(m, (0, 0.52, 0), (0, 0.84, 0), 0.03, "bellGold")
    rod_of(m, (0, 0.6, 0), (0.12, 0.64, 0), 0.03, "bellGold")


@townsperson("horace")
def horace(m, v):
    """Horace Level: a waistcoat with a spirit level across it, leaning so far that he must be right."""
    with m.group() as whole:
        legs(m, "clothGrey", "bootLeatherDark")
        body(m, "blossom", 0.56, 0.34, belt="bootLeatherDark")
        m.box(0.24, 0.5, 0.04).at(0, HIP + 0.02, 0.17).paint("paintWhite")
        arm(m, 1, "paintWhite", "skinLight", 0.56, forward=10, out=54)
        arm(m, -1, "paintWhite", "skinLight", 0.56, forward=60, bend=40)
        m.box(0.5, 0.1, 0.08).at(-0.2, 0.96, 0.52).paint("brass")
        m.box(0.14, 0.06, 0.09).at(-0.2, 0.98, 0.525).paint("poolMint")
    whole.tilt(z=-9)


@head_of("horace")
def horace_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.09)
    hair_cap(m, "hairGrey", 0.06, 0.16)
    m.box(0.36, 0.09, 0.08).at(0, 0.1, FRONT).paint("hairGrey")
    m.box(0.34, 0.03, 0.04).at(0, 0.34, FRONT).paint("hairGrey")


@townsperson("harriet")
def harriet(m, v):
    """Harriet Level: a teapot poured beside the cup that she holds in the other hand, and leaning as he does."""
    with m.group() as whole:
        legs(m, "paintWhite", "canvasRed")
        m.lathe([(0.42, HIP - 0.42), (0.28, HIP + 0.02)], 8).paint("clothPurple")
        body(m, "coralLavender", 0.5, 0.32, belt="paintWhite")
        m.box(0.36, 0.44, 0.05).at(0, HIP - 0.3, 0.32).paint("paintWhite")
        arm(m, 1, "coralLavender", "skinMid", 0.5, forward=74, bend=10)
        arm(m, -1, "coralLavender", "skinMid", 0.5, forward=44, bend=40)
        m.ball(0.14, 1).at(0.3, 1.1, 0.66).paint("canvasBlue")
        rod_of(m, (0.2, 1.1, 0.7), (0.08, 1.18, 0.74), 0.04, "canvasBlue")
        rod_of(m, (0.06, 1.16, 0.75), (0.06, 0.4, 0.75), 0.02, "crownGold")
        m.lathe([(0.06, 0.8), (0.1, 0.92)], 7).at(-0.24, 0, 0.56).paint("paintWhite")
    whole.tilt(z=-9)


@head_of("harriet")
def harriet_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairDark", 0.14, 0.26)
    for s in (-1, 1):
        m.ball(0.14, 1).at(s * 0.26, 0.38, -0.04).paint("hairDark")
    m.box(0.18, 0.05, 0.04).at(0, 0.09, FRONT).paint("inkRed")


# --- What they have on First Bite ----------------------------------------------------


@thing("dangles-scale")
def dangles_scale(m, v):
    """A pole over the edge with marks on it, a net under it, and a slate of seconds: the fish is let go of here."""
    m.box(1.5, 0.8, 0.7).paint("plank")
    m.box(1.64, 0.1, 0.84).at(0, 0.8, 0).paint("paintWhite")
    for i in range(4):
        m.box(0.3, 0.62, 0.05).at(-0.54 + i * 0.36, 0.08, 0.36).paint("parasolRed" if i % 2 else "paintWhite")
    m.cylinder(0.08, 3.2, 6).at(0.62, 0.9, -0.16).paint("paintWhite")
    for i in range(5):
        m.box(0.34, 0.06, 0.06).at(0.62, 1.4 + i * 0.5, -0.1).paint("clothNavy")
    m.box(0.9, 0.08, 0.08).at(0.24, 3.9, -0.16).paint("plankDark")
    m.box(0.56, 0.44, 0.05).tilt(x=-12).at(-0.4, 0.9, -0.1).paint("inkIndigo")
    for i in range(4):
        m.box(0.03, 0.2, 0.03).tilt(x=-12).at(-0.56 + i * 0.1, 1.02, -0.06).paint("paintWhite")
    m.ball(0.17, 1).scale(1.3, 0.8, 0.8).at(0.1, 1.02, 0.1).paint("paneTeal")
    m.stands(1.7, 0.9)


@thing("dangles-rack")
def dangles_rack(m, v):
    """The bench of a rod maker, where whatever is finished hangs from a beam, since it will not lie down."""
    m.box(2.5, 0.12, 0.8).at(0, 0.84, 0).paint("woodPale")
    for x in (-1.14, 1.14):
        for z in (-0.3, 0.3):
            m.box(0.12, 0.84, 0.12).at(x, 0, z).paint("plankDark")
        m.box(0.12, 2.5, 0.12).at(x, 0, -0.4).paint("plankDark")
    m.box(2.7, 0.16, 0.2).at(0, 2.44, -0.4).paint("parasolRed")
    m.prism(2.9, 0.4, 0.9).at(0, 2.6, -0.3).paint("wallYellow")
    for x, colour in ((-0.8, "fishSilver"), (-0.4, "woodPale"), (0.44, "canvasBlue"), (0.84, "bellGold")):
        m.box(0.05, 1.3, 0.05).tilt(z=x * 3).at(x, 1.1, -0.38).paint(colour)
        m.box(0.09, 0.28, 0.09).at(x, 1.1, -0.38).paint("bootLeather")
    m.box(0.5, 0.1, 0.3).at(-0.7, 0.96, 0.12).paint("canvasRed")
    for i in range(3):
        m.ball(0.08).at(0.3 + i * 0.22, 1.02, 0.14).paint(("parasolRed", "paintWhite", "lampYellow")[i])
    m.stands(2.6, 1.0)


@thing("dangles-hook-door")
def dangles_hook_door(m, v):
    """A small round door in the foot of the hook, two steps, and a brush to wipe the sea off one's feet."""
    m.box(1.5, 0.16, 0.9).at(0, 0, 0.2).paint("choirPale")
    m.box(1.2, 0.16, 0.6).at(0, 0.16, 0.05).paint("paintWhite")
    m.cylinder(1.0, 0.36, 12).tilt(x=90).at(0, 1.1, -0.2).paint("rockLight")
    m.cylinder(0.8, 0.44, 12).tilt(x=90).at(0, 1.1, -0.2).paint("parasolRed")
    m.cylinder(0.26, 0.5, 8).tilt(x=90).at(0, 1.4, -0.2).paint("windowLit").use("window")
    m.box(0.12, 0.12, 0.12).at(0.5, 1.0, 0.28).paint("bellGold")
    m.box(0.4, 0.1, 0.2).at(0.8, 0.1, 0.6).paint("crateDark")
    m.stands(1.5, 0.8)


@thing("dangles-kite", sits="free")
def dangles_kite(m, v):
    """A kite from a bluff far away, pegged down by its tail. It pulls."""
    m.box(0.1, 0.24, 0.1).paint("plankDark")
    rod_of(m, (0, 0.2, 0), (0.7, 1.5, 0), 0.03, "rope")
    with m.group() as kite:
        m.box(0.05, 1.7, 0.05).paint("woodPale")
        m.box(1.1, 0.05, 0.05).at(0, 1.05, 0).paint("woodPale")
        m.box(0.8, 0.8, 0.04).tilt(z=45).at(0.28, 0.66, 0).paint("canvasBlue")
        m.box(0.36, 0.36, 0.06).tilt(z=45).at(0.13, 0.81, 0).paint("lampYellow")
    kite.tilt(x=-20, z=-28).at(0.7, 1.5, 0)
    for i in range(3):
        m.box(0.24, 0.1, 0.05).tilt(z=i * 30).at(0.18 + i * 0.2, 0.5 + i * 0.36, 0.02).paint(("parasolRed", "paintWhite", "parasolRed")[i])
    m.stands()


@thing("dangles-ballast")
def dangles_ballast(m, v):
    """A good weight, of the sort that Prudence Ballast puts by for a friend: iron, a ring, and a ribbon on it."""
    m.lathe([(0.28, 0), (0.32, 0.1), (0.26, 0.34), (0.12, 0.44), (0.0, 0.46)], 9).paint("iron")
    m.lathe([(0.32, 0.14), (0.33, 0.2), (0.3, 0.24)], 9).paint("bellGold")
    m.box(0.08, 0.2, 0.05).at(-0.09, 0.42, 0).paint("brass")
    m.box(0.08, 0.2, 0.05).at(0.09, 0.42, 0).paint("brass")
    m.box(0.26, 0.07, 0.05).at(0, 0.6, 0).paint("brass")
    for s in (-1, 1):
        m.box(0.22, 0.12, 0.04).tilt(z=s * 24).at(s * 0.12, 0.44, 0.16).paint("wallPink")
    m.stands(0.6)


@thing("dangles-case")
def dangles_case(m, v):
    """A piece of luggage for a goose, with labels of places it has not been to."""
    m.box(0.72, 0.46, 0.3).at(0, 0.01, 0).paint("bootLeather")
    for x in (-0.22, 0.22):
        m.box(0.08, 0.48, 0.32).at(x, 0, 0).paint("bootLeatherDark")
    m.box(0.26, 0.07, 0.07).at(0, 0.49, 0).paint("bootLeatherDark")
    m.box(0.18, 0.14, 0.02).tilt(z=9).at(0, 0.2, 0.16).paint("lampPaper")
    m.box(0.14, 0.1, 0.02).tilt(z=-14).at(0.0, 0.1, 0.17).paint("canvasRed")
    m.stands(0.7, 0.4)


@thing("dangles-garden")
def dangles_garden(m, v):
    """What was let down: a round of turf with reef on it, a gate that stands open, a bench, a bean and a can, all wet."""
    m.lathe([(1.7, 0), (1.8, 0.14), (1.6, 0.22), (0, 0.24)], 12).paint("grassDark")
    for i in range(11):
        a = (i + 0.5) / 12 * math.tau + 0.26
        x, z = math.sin(a) * 1.62, math.cos(a) * 1.62
        m.box(0.09, 0.62 + 0.1 * (i % 3), 0.07).at(x, 0.14, z).paint("paintWhite" if i % 3 else "coralPink")
    # The gate, wide open, and its one post. The other has been carried up by hand.
    for x in (-0.5, 0.5):
        m.box(0.16, 1.1, 0.16).at(x, 0.14, 1.6).paint("plankDark")
        m.ball(0.12).at(x, 1.3, 1.6).paint("coralOrange")
    with m.group() as gate:
        for i in range(4):
            m.box(0.09, 0.7, 0.05).at(0.12 + i * 0.22, 0.1, 0).paint("paintWhite")
        for y in (0.24, 0.62):
            m.box(0.86, 0.08, 0.07).at(0.45, y, 0.03).paint("paintWhite")
    gate.turn(-105).at(0.5, 0.2, 1.62)
    # The bench, and the bean, on its pole again.
    m.box(1.0, 0.09, 0.34).at(-0.7, 0.56, -0.8).paint("woodPale")
    for x in (-1.1, -0.3):
        m.box(0.1, 0.36, 0.3).at(x, 0.2, -0.8).paint("plankDark")
    m.box(0.06, 1.9, 0.06).at(0.8, 0.2, -0.5).paint("woodPale")
    for i in range(5):
        m.ball(0.2, 1).scale(1, 0.6, 1).at(0.8 + math.sin(i * 2) * 0.16, 0.5 + i * 0.34, -0.5 + math.cos(i * 2) * 0.16).paint("leavesLight" if i % 2 else "leaves")
    m.cylinder(0.16, 0.3, 8).at(0.2, 0.22, 0.2).paint("canvasBlue")
    rod_of(m, (0.32, 0.3, 0.2), (0.62, 0.56, 0.2), 0.04, "canvasBlue")
    for x, z in ((-1.2, 0.4), (1.2, 0.5)):
        m.cone(0.2, 0.4, 5).at(x, 0.2, z).paint("coralMagenta")
        m.cone(0.14, 0.3, 5).tilt(z=30).at(x + 0.12, 0.24, z).paint("coralPink")
    m.stands(2.6)


# --- On the sea, on nobody's chart ---------------------------------------------------


@sea("dangles-reef", sits="water")
def dangles_reef(m, v):
    """A ring of coral, quite round, that has grown along a garden wall. The gap in it is where the gate was."""
    count = 14
    for i in range(count):
        if i in (0, 1):
            continue
        a = i / count * math.tau
        x, z = math.sin(a) * 3.8, math.cos(a) * 3.8
        m.rock(0.95, 0.24).scale(1, 0.62, 1).turn(i * 57).at(x, -0.28, z).paint("coralPink" if i % 3 else "coralOrange")
        if i % 2:
            m.cone(0.26, 0.9, 5).tilt(z=(i % 4 - 1) * 12).at(x, 0.2, z).paint(("coralMagenta", "coralYellow", "coralRed")[i % 3])
        if i % 4 == 2:
            m.box(0.1, 0.9, 0.1).tilt(z=8).at(x * 0.92, 0.1, z * 0.92).paint("paintWhite")
    m.land(ring(3.3, 14), -0.3, -1.0).paint("lagoonSand")
    m.stands(3.4)


# --- Within --------------------------------------------------------------------------


def _shank(m, long, high, edge):
    """Painted once, and rusting since: plates one over the other, with rivets."""
    wide = long + 0.36
    m.box(wide, high, 0.36).at(0, 0, -0.18).paint("rustStoneDark")
    for i in range(3):
        y = i * high / 3
        m.box(long, high / 3 - 0.08, 0.08).at(0, y, 0.03).paint(("rustStone", "coralDark", "rustStoneTop")[(i + edge.way) % 3])
    m.box(long, 0.1, 0.14).at(0, high * 0.67 - 0.09, 0.06).paint("wetCopperDark")
    m.box(wide, 0.14, 0.46).at(0, high, -0.18).paint("fishSilver")
    for s in (-1, 1):
        for y in (0.4, 2.1, 3.9):
            m.box(0.1, 0.1, 0.1).at(s * long * 0.38, y, 0.09).paint("wetCopperDark")


hook_room = Room("danglesInsides.json", "dangles-hook", ABOVE)
hook_room.floor(boards(("rockLight", "fishSilver", "rockLight"), wide=0.7), stub="rustStoneDark", under="belowRock")
hook_room.walls(_shank)


def _aslant(m, long, high, edge):
    """Wallpaper that runs sideways, and boards where there was once a ceiling."""
    wide = long + 0.3
    m.box(wide, high, 0.32).at(0, 0, -0.16).paint("coralDark")
    for i in range(6):
        m.box(long, high / 6, 0.05).at(0, i * high / 6, 0.02).paint("blossomLight" if i % 2 else "porcelain")
    # The skirting board goes up the wall, as the floor was once there.
    m.box(0.2, high, 0.1).at(-long / 2 + 0.3, 0, 0.06).paint("plankDark")
    m.box(wide, 0.12, 0.42).at(0, high, -0.16).paint("foundryBrickDark")


aslant = Room("danglesInsides.json", "dangles-aslant", ABOVE)
aslant.floor(boards(("blossomLight", "porcelain", "blossomLight"), wide=0.6), stub="coralDark", under="belowRock", rim="blackSandDark")
aslant.walls(_aslant)


@thing("dangles-line-in", sits="free")
def dangles_line_in(m, v):
    """The line itself, as thick as a tree, out of the light above and into a splice that somebody large has tied."""
    for i in range(9):
        m.cylinder(0.3, 0.66, 8).tilt(z=3 if i % 2 else -3).at(0, 1.2 + i * 0.64, 0).paint("moonWhite" if i % 2 else "paintWhite")
    m.lathe([(0.9, 0), (0.9, 0.2), (0.6, 0.3)], 10).paint("rockLight")
    for i in range(3):
        r = 0.66 - i * 0.07
        m.lathe([(r - 0.14, 0.3 + i * 0.3), (r, 0.36 + i * 0.3), (r, 0.54 + i * 0.3), (r - 0.14, 0.6 + i * 0.3)], 10).paint("paintWhite" if i % 2 else "moonWhite")
    # What people have tied to it: a ribbon for every bite that did not come to anything.
    for i, colour in enumerate(("parasolRed", "lampYellow", "paintBlue", "coralPink", "meadow")):
        a = i * 1.3
        m.box(0.09, 0.5, 0.03).turn(math.degrees(a)).at(math.sin(a) * 0.34, 1.3 + (i % 3) * 0.24, math.cos(a) * 0.34).paint(colour)
    m.stands(1.3)


@thing("dangles-ledge")
def dangles_ledge(m, v):
    """A shelf of candles and little hooks of tin, each thank-you from somebody who was not pulled up."""
    m.box(1.7, 0.7, 0.5).paint("rockLight")
    m.box(1.86, 0.1, 0.62).at(0, 0.7, 0).paint("paintWhite")
    for i, x in enumerate((-0.66, -0.36, 0.0, 0.4, 0.68)):
        tall = 0.16 + (i * 7 % 4) * 0.07
        m.cylinder(0.07, tall, 6).at(x, 0.8, 0.05 * (i % 2)).paint("ivoryLight")
        m.box(0.05, 0.1, 0.05).at(x, 0.8 + tall, 0.05 * (i % 2)).paint("lantern").use("flame")
    for x in (-0.5, 0.0, 0.5):
        m.box(0.06, 0.3, 0.05).at(x, 0.3, 0.27).paint("bellGold")
        m.box(0.2, 0.06, 0.05).at(x + 0.07, 0.24, 0.27).paint("bellGold")
    m.stands(1.8, 0.6)


@thing("dangles-stuck-letter", sits="free")
def dangles_stuck_letter(m, v):
    """A letter stuck fast between two plates, open, with one corner bent by something wide."""
    m.box(0.1, 1.1, 0.14).at(0, 0, -0.08).paint("wetCopperDark")
    m.box(0.62, 0.46, 0.04).tilt(z=12, x=-10).at(0, 1.05, 0).paint("lampPaper")
    m.box(0.62, 0.16, 0.05).tilt(z=12, x=24).at(0.0, 1.44, 0.06).paint("ivoryWarm")
    for y in (1.16, 1.26):
        m.box(0.4, 0.03, 0.05).tilt(z=12, x=-10).at(0, y, 0.02).paint("inkIndigo")
    m.stands()


@thing("dangles-picture", 3, sits="free")
def dangles_picture(m, v):
    """What hangs at the Levels': an aunt, a ship and a bowl of fruit, each as straight as the house is not."""
    with m.group() as frame:
        m.box(1.0, 1.0, 0.1).at(0, 0, 0).paint("bellGold")
        m.box(0.78, 0.78, 0.13).at(0, 0.11, 0).paint(("inkIndigo", "skyMelt", "wallYellow")[v])
        if v == 0:
            m.box(0.4, 0.3, 0.15).at(0, 0.12, 0).paint("clothPurple")
            m.box(0.26, 0.28, 0.16).at(0, 0.42, 0).paint("skinLight")
            m.box(0.32, 0.12, 0.17).at(0, 0.68, 0).paint("hairGrey")
        elif v == 1:
            m.box(0.78, 0.2, 0.15).at(0, 0.11, 0).paint("canvasBlue")
            m.box(0.4, 0.1, 0.16).at(0, 0.28, 0).paint("plankDark")
            m.box(0.28, 0.32, 0.15).at(0.02, 0.4, 0).paint("paintWhite")
        else:
            m.box(0.46, 0.14, 0.15).at(0, 0.2, 0).paint("canvasBlue")
            for x, colour in ((-0.13, "parasolRed"), (0.03, "leavesLight"), (0.16, "coralOrange")):
                m.ball(0.1).at(x, 0.4, 0.03).paint(colour)
    # Along the wall, or it would hang upright.
    frame.tilt(z=(7, -8, 6)[v]).at(0, 1.1, 0)
    m.stands()


@thing("dangles-bolted-table")
def dangles_bolted_table(m, v):
    """A table with its legs screwed to the floor, cups in holes of their own, and a chair that is nailed to it."""
    m.cylinder(0.8, 0.1, 10).at(0, 0.74, 0).paint("woodPale")
    for x, z in ((-0.4, -0.4), (0.4, -0.4), (-0.4, 0.4), (0.4, 0.4)):
        m.box(0.12, 0.74, 0.12).at(x, 0, z).paint("plankDark")
        m.box(0.26, 0.08, 0.26).at(x, 0, z).paint("iron")
    for x, z in ((-0.36, 0.12), (0.3, -0.24)):
        m.lathe([(0.08, 0.84), (0.13, 1.0)], 7).at(x, 0, z).paint("paintWhite")
    m.ball(0.2, 1).at(0.1, 0.96, 0.26).paint("canvasBlue")
    m.box(0.2, 0.08, 0.08).at(0.34, 0.98, 0.26).paint("canvasBlue")
    m.stands(1.6)


@thing("dangles-wall-stove")
def dangles_wall_stove(m, v):
    """The stove, which came down with the house and burns sideways ever since."""
    m.box(1.3, 0.9, 0.8).paint("iron")
    m.box(0.5, 0.5, 0.06).at(0.28, 0.2, 0.4).paint("voidBlack")
    m.box(0.38, 0.38, 0.09).at(0.28, 0.26, 0.4).paint("emberMid").use("flame")
    m.box(0.2, 1.0, 0.86).at(-0.6, 0, 0).paint("bronzeDark")
    # Its pipe goes out by the wall.
    m.cylinder(0.15, 1.1, 8).tilt(z=90).at(-0.55, 0.6, -0.1).paint("bronze")
    m.lathe([(0.2, 0.9), (0.22, 1.1), (0.06, 1.18)], 8).at(0.1, 0, 0).paint("canvasRed")
    m.stands(1.4, 0.9)


@thing("dangles-fallen-lamp")
def dangles_fallen_lamp(m, v):
    """The lamp of the ceiling, which now grows out of the wall and across the room at the height of one's knees."""
    m.cylinder(0.3, 0.12, 8).paint("brass")
    m.cylinder(0.05, 0.9, 6).at(0, 0.1, 0).paint("brass")
    for a in (0, 120, 240):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        rod_of(m, (0, 0.8, 0), (c * 0.42, 1.0, s * 0.42), 0.04, "brass")
        m.lathe([(0.12, 1.0), (0.18, 1.2)], 7).at(c * 0.42, 0, s * 0.42).paint("lantern").use("window")
    m.stands(0.9)


# --- The rods ------------------------------------------------------------------------


@rod("counterweight-rod")
def counterweight_rod(m, v):
    """Navy and white, with a lead weight at either end on a brass arm: neither end minds the other."""
    shaft(m, 0.08, 0.05, ["clothNavy", "paintWhite", "clothNavy", "paintWhite", "clothNavy"], pieces=5, sides=6)
    # The great one rides over the hand, the small one hangs far out under the line: so it evens out.
    for z, y, r in ((0.34, 0.31, 0.18), (1.5, -0.33, 0.13)):
        stick(m, (z, 0.0), (z, y * 0.7), "brass", 0.045)
        plate(m, around(z, y, r, 9), "deepInk", 0.2)
        plate(m, around(z, y, r * 0.5, 7), "bellGold", 0.24)
    # The arm between them, and what it turns on.
    stick(m, (0.42, 0.2), (1.44, -0.24), "brass", 0.03)
    plate(m, [(0.78, -0.2), (1.02, -0.2), (0.9, 0.04)], "parasolRed", 0.14)
    grip(m, "clothNavy", 0.08)
    reel(m, "deepInk", "bellGold")


@rod("second-bite-rod")
def second_bite_rod(m, v):
    """Gethin's first: green once, mended with rope, a sprig still growing from it, and two bells that ring one after the other."""
    bent(m, [(0.12, 0.0), (0.5, 0.04), (0.9, -0.02), (1.3, 0.03), (TIP, 0.0)], ["meadowDark", "woodPale", "meadowDark", "woodPale"], 0.08, 0.045, 6)
    for z in (0.52, 0.58, 1.06, 1.12):
        ring_on(m, z, "rope", 0.095, 0.045)
    for z, r in ((1.36, 0.11), (1.58, 0.085)):
        stick(m, (z, 0.0), (z, -0.14), "brass", 0.03)
        plate(m, [(z - r * 0.5, -0.12), (z + r * 0.5, -0.12), (z + r, -0.12 - r * 1.8), (z - r, -0.12 - r * 1.8)], "bellGold", 0.16)
        plate(m, around(z, -0.14 - r * 1.9, r * 0.3, 6), "canvasRed", 0.1)
    for z, y, s in ((0.8, 0.1, 1), (0.92, 0.2, -1), (0.74, 0.26, 1)):
        stick(m, (0.82, 0.02), (z, y), "leaves", 0.03)
        plate(m, around(z, y, 0.075, 6, tall=0.05), "leavesLight" if s > 0 else "leaves", 0.12)
    grip(m, "canvas", 0.075)
    reel(m, "plankDark", "brass")


@rod("skyhook-rod")
def skyhook_rod(m, v):
    """Silver as the great hook is, a red float at its waist, and at its tip a hook that points up, in a small cloud."""
    shaft(m, 0.085, 0.05, ["fishSilver", "paintWhite", "fishSilver", "moonWhite", "fishSilver"], pieces=5, sides=6)
    plate(m, [(0.56, 0.0), (0.64, 0.17), (0.78, 0.17), (0.78, -0.17), (0.64, -0.17)], "paintWhite", 0.26)
    plate(m, [(0.78, 0.17), (0.92, 0.17), (1.02, 0.0), (0.92, -0.17), (0.78, -0.17)], "parasolRed", 0.26)
    # The hook, the way they see it from above.
    bent(m, [(1.36, 0.0), (1.36, 0.3), (1.46, 0.44), (1.62, 0.42), (1.68, 0.28)], ["fishSilver", "sparkWhite"], 0.055, 0.04, 5)
    plate(m, [(1.68, 0.24), (1.6, 0.36), (1.75, 0.4)], "sparkWhite", 0.08)
    for z, y, r in ((1.24, -0.03, 0.12), (1.36, -0.08, 0.14), (1.5, -0.04, 0.12)):
        plate(m, around(z, y, r, 8), "cloudWhite", 0.24).use("flame")
    ring_on(m, 0.42, "bellGold", 0.11, 0.05)
    grip(m, "clothNavy", 0.08)
    reel(m, "parasolRed", "bellGold")


# --- The Small Tug -------------------------------------------------------------------


@piece("tug-line")
def tug_line(m, v):
    """A line of the clouds, from far above to a hook with a puff of cloud on it. Its origin is where the puff begins."""
    m.box(0.06, 13.0, 0.06).at(0, 0.7, 0).paint("clothNavy")
    m.lathe([(0.0, 0.6), (0.24, 0.72), (0.24, 0.9)], 8).paint("paintWhite")
    m.lathe([(0.24, 0.9), (0.2, 1.1), (0.0, 1.2)], 8).paint("parasolRed")
    rod_of(m, (0, 0.62, 0), (0, 0.1, 0), 0.04, "fishSilver")
    rod_of(m, (0, 0.1, 0), (0.2, 0.0, 0), 0.04, "fishSilver")
    rod_of(m, (0.2, 0.0, 0), (0.26, 0.24, 0), 0.04, "fishSilver")
    for x, y in ((0.1, 0.05), (0.24, 0.1), (0.02, 0.12)):
        m.ball(0.13, 1).at(x, y, 0.02).paint("cloudWhite")


@piece("tug-fish")
def tug_fish(m, v):
    """The Small Tug itself, a little larger than it is, or nobody would see it: red, round, with a white sash. Its head is at +z."""
    m.ball(0.34, 1).scale(0.8, 0.9, 1.2).at(0, 0, 0).paint("parasolRed")
    m.ball(0.3, 1).scale(0.8, 0.6, 1.1).at(0, -0.1, 0.02).paint("ivoryWarm")
    m.cylinder(0.33, 0.12, 9).tilt(x=90).at(0, 0, -0.08).paint("paintWhite")
    for s in (-1, 1):
        m.box(0.06, 0.15, 0.15).at(s * 0.2, 0.0, 0.26).paint("paintWhite")
        m.box(0.07, 0.09, 0.08).at(s * 0.21, 0.02, 0.29).paint("eye")
        # Arms, if it had any.
        m.box(0.26, 0.06, 0.2).tilt(z=s * 24).at(s * 0.36, 0.0, 0.0).paint("lampYellow")
    m.box(0.05, 0.42, 0.26).at(0, -0.2, -0.44).paint("lampYellow")
    m.box(0.05, 0.2, 0.3).at(0, 0.24, -0.04).paint("lampYellow")


@model("bobber-somebodys-hook", "bobbers", variants=2, sits="water")
def bobber_somebodys_hook(m, v):
    """The smallest hook they have, with a red and white float of its own. At a bite it bends."""
    m.lathe([(0.0, -0.16), (0.17, -0.06), (0.19, 0.04)], 9).paint("paintWhite")
    m.lathe([(0.19, 0.04), (0.14, 0.16), (0.0, 0.2)], 9).paint("parasolRed")
    lean = 16 if v else 0
    with m.group() as hook:
        rod_of(m, (0, 0.16, 0), (0, 0.56, 0), 0.035, "fishSilver")
        rod_of(m, (0, 0.56, 0), (0.16, 0.66, 0), 0.035, "fishSilver")
        rod_of(m, (0.16, 0.66, 0), (0.24, 0.5, 0), 0.035, "fishSilver")
        m.box(0.1, 0.05, 0.05).at(0.2, 0.48, 0).paint("sparkWhite")
    hook.tilt(z=-lean)


@model("decor-weight-lifted", "aquarium")
def decor_weight_lifted(m, v):
    """A bar with two great weights, held up by something as long as a finger, which is looking elsewhere."""
    m.lathe([(0.5, 0), (0.46, 0.08), (0, 0.1)], 10).paint("tableStone")
    m.ball(0.12, 1).scale(0.8, 1, 1).at(0, 0.24, 0).paint("parasolRed")
    m.box(0.18, 0.06, 0.18).at(0, 0.24, 0).paint("paintWhite")
    for s in (-1, 1):
        m.box(0.04, 0.05, 0.03).at(s * 0.05, 0.3, 0.1).paint("eye")
        rod_of(m, (s * 0.08, 0.28, 0), (s * 0.16, 0.56, 0), 0.025, "lampYellow")
        m.cylinder(0.26, 0.16, 10).tilt(z=90).at(s * 0.46, 0.58, 0).paint("deepInk")
        m.cylinder(0.12, 0.2, 8).tilt(z=90).at(s * 0.46, 0.58, 0).paint("bellGold")
    rod_of(m, (-0.56, 0.58, 0), (0.56, 0.58, 0), 0.03, "iron")
    m.stands()
