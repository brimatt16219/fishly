"""
What Frostspire Reach was filled with (task 5.115.3): its postman, his sledge and
the dogs who read it all first; an angler with no hook; the keeper of the oldest
snowflake; and Bolt Upright, who is a snowman and has toppled over (5.116.1). The
bunks and stores that make camps of the huts on the way up. And what Signe
Askeland gives whoever has brought her enough fish.
"""

from aquarium import decor
from bobbers import bobber
from character import TOP, hat
from kit import model
from place_frostspire_folk import coat, ruff
from town import GROUP, bedding, lamp
from townsfolk import FRONT, HEAD, HIP, SEAT, arm, beard, body, crate, eyes, hair_cap, head_of, legs, sitting, skull, townsperson


# --- The postman, his sledge and his dogs ---------------------------------------------------


@townsperson("torvald")
def torvald(m, v):
    """Torvald Skein: broad, in a red felt coat, a bag across him, reading the back of a letter with a bite out of it."""
    legs(m, "clothNavy", "bootLeather", leg=0.22)
    coat(m, "feltRed", wide=0.68, deep=0.46)
    ruff(m, wide=0.66, deep=0.48)
    m.box(0.16, 0.34, 0.4).at(-0.42, HIP - 0.12, 0.0).paint("bootLeatherLight")
    m.box(0.18, 0.15, 0.42).at(-0.42, HIP + 0.1, 0.0).paint("bootLeather")
    arm(m, 1, "feltRed", "feltBlue", width=0.64, thick=0.17, forward=44, bend=74)
    arm(m, -1, "feltRed", "feltBlue", width=0.64, thick=0.17, forward=44, bend=74)
    m.box(0.36, 0.24, 0.02).tilt(x=-24).at(0.03, HIP + 0.24, 0.56).paint("paintWhite")
    m.box(0.09, 0.09, 0.05).at(0.19, HIP + 0.38, 0.49).paint("feltRed")
    m.box(0.05, 0.05, 0.03).at(-0.1, HIP + 0.38, 0.5).paint("paintRed")
    m.stands(0.8, 0.8)


@head_of("torvald")
def torvald_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.28, height=0.08)
    beard(m, "hairBlond", length=0.26)
    for side in (-1, 1):
        m.cylinder(0.04, 0.2, 5, top=0.055).at(side * 0.12, -0.22, FRONT).paint("hairBlond")
        m.box(0.09, 0.05, 0.09).at(side * 0.12, -0.24, FRONT).paint("feltBlue")
        m.box(0.09, 0.3, 0.26).at(side * 0.27, 0.12, 0).paint("furShade")
    m.box(HEAD + 0.1, 0.22, 0.5).at(0, 0.4, 0).paint("feltRed")
    m.box(0.5, 0.17, 0.07).at(0, 0.38, 0.25).paint("furShade")
    m.box(0.1, 0.1, 0.03).at(0, 0.42, 0.29).paint("sunGold")


def dog_head(m, laughs, fur, mask):
    m.box(0.26, 0.24, 0.24).at(0, 0, 0).paint(fur)
    m.box(0.15, 0.12, 0.17).at(0, 0.01, 0.17).paint(mask)
    m.box(0.07, 0.05, 0.04).at(0, 0.1, 0.25).paint("eye")
    for side in (-1, 1):
        m.cone(0.07, 0.15, 4).at(side * 0.09, 0.22, -0.02).paint(fur)
        # Laughing, they have their eyes shut.
        m.box(0.06, 0.025 if laughs else 0.055, 0.02).at(side * 0.075, 0.15, 0.125).paint("eye")
    if laughs:
        m.box(0.09, 0.05, 0.14).at(0, -0.03, 0.17).paint("coralRed")


@model("post-dog", GROUP, variants=2)
def sledge_dog(m, v):
    """One sits up and is quite innocent. The other has rolled over, all four feet in the air, and cannot stop."""
    fur, mask = (("slateViolet", "snow"), ("furShade", "furPale"))[v]
    if v == 0:
        m.lathe([(0.2, 0), (0.24, 0.16), (0.17, 0.46), (0.12, 0.6)], 7).scale(1, 1, 1.15).at(0, 0, -0.08).paint(fur)
        m.box(0.2, 0.34, 0.12).at(0, 0.18, 0.08).paint(mask)
        for side in (-1, 1):
            m.box(0.09, 0.38, 0.09).at(side * 0.09, 0, 0.17).paint(mask)
            m.box(0.12, 0.08, 0.26).at(side * 0.18, 0, 0.06).paint(fur)
        m.lathe([(0.1, 0), (0.09, 0.2), (0.0, 0.42)], 6).tilt(x=-40).at(0, 0.1, -0.32).paint(fur)
        with m.group() as head:
            dog_head(m, False, fur, mask)
        head.turn(-28).at(0, 0.6, 0.04)
        m.box(0.26, 0.06, 0.24).at(0, 0.55, 0.0).paint("feltRed")
    else:
        m.box(0.36, 0.3, 0.72).bevel(0.07).at(0, 0.02, 0).paint(fur)
        m.box(0.22, 0.05, 0.6).at(0, 0.3, 0).paint(mask)
        for i, (x, z) in enumerate(((-0.12, 0.24), (0.12, 0.2), (-0.12, -0.24), (0.12, -0.2))):
            m.box(0.09, 0.3, 0.09).tilt(x=(-16, 10, 18, -8)[i], z=(10, -14, 12, -10)[i]).at(x, 0.3, z).paint(mask)
        m.box(0.12, 0.12, 0.4).turn(24).at(0.06, 0.03, -0.5).paint(fur)
        with m.group() as head:
            dog_head(m, True, fur, mask)
        head.tilt(x=18, z=28).at(0.02, 0.06, 0.44)
    m.stands(0.45, 0.7)


@model("post-sledge", GROUP)
def post_sledge(m, v):
    """The post sledge, with a blanket over the bags. Something under it is breathing."""
    for side in (-1, 1):
        x = side * 0.42
        runner = lambda y, z, up: [(x - 0.04, y, z), (x + 0.04, y, z), (x + 0.04, y + up, z), (x - 0.04, y + up, z)]
        m.loft([runner(0, -1.0, 0.08), runner(0, 0.8, 0.08), runner(0.4, 1.25, 0.07)]).paint("iron")
        for z in (-0.8, 0.0, 0.7):
            m.box(0.07, 0.26, 0.07).at(x, 0.06, z).paint("woodPale")
        m.box(0.06, 0.9, 0.06).tilt(x=-14).at(x, 0.3, -0.96).paint("woodPale")
    m.box(0.9, 0.06, 0.06).at(0, 1.14, -1.18).paint("feltRed")
    for i in range(5):
        m.box(0.18, 0.05, 1.9).at(-0.38 + i * 0.19, 0.3, -0.06).paint(("plank", "woodPale")[i % 2])
    for x, z, h, c in ((-0.2, 0.42, 0.42, "canvas"), (0.2, 0.36, 0.34, "bootLeatherLight"), (-0.18, -0.62, 0.5, "bootLeatherLight"), (0.2, -0.66, 0.4, "canvas")):
        m.box(0.38, h, 0.44).bevel(0.06).turn(x * 30).at(x, 0.35, z).paint(c)
    rug = lambda w, y, a, b: [(-w, y, a), (w, y, a), (w, y, b), (-w, y, b)]
    m.loft([rug(0.46, 0.36, -0.42, 0.2), rug(0.3, 0.68, -0.34, 0.12)]).paint("feltBlue")
    m.box(0.12, 0.34, 0.5).at(0.06, 0.36, -0.11).paint("furPale")
    # A tail, that nobody has noticed.
    m.box(0.07, 0.07, 0.3).turn(60).at(0.52, 0.4, 0.1).paint("hairGinger")
    m.box(0.075, 0.075, 0.08).turn(60).at(0.68, 0.4, 0.2).paint("snow")
    m.box(0.3, 0.2, 0.02).at(-0.2, 0.52, 0.66).paint("paintWhite")


@model("dog-dig", "quests")
def dog_dig(m, v):
    """A heap that a dog has made over something, with a corner of it sticking out."""
    m.lathe([(0.46, 0), (0.34, 0.12), (0.14, 0.26), (0.0, 0.28)], 8).paint("snow")
    m.lathe([(0.5, 0), (0.44, 0.05)], 8).paint("snowShade")
    m.box(0.26, 0.24, 0.02).tilt(x=-20, z=16).at(0.08, 0.16, 0.06).paint("canvas")
    m.box(0.05, 0.05, 0.026).tilt(x=-20, z=16).at(0.1, 0.32, 0.0).paint("paintRed")
    for x, z in ((0.5, 0.4), (0.66, 0.6), (0.52, 0.78)):
        m.box(0.1, 0.02, 0.12).at(x, 0, z).paint("snowLilac")


# --- The angler with no hook ----------------------------------------------------------------------


@townsperson("signe")
def signe(m, v):
    """Signe Askeland, on a box at the edge: a pale blue coat, a long rod, and a line that ends in a small knot."""
    crate(m)
    sitting(m, "clothGrey", "bootLeather")
    with m.group() as rest:
        body(m, "iceDeep", width=0.52, depth=0.34)
        m.box(0.58, 0.22, 0.5).at(0, HIP - 0.03, 0.08).paint("iceDeep")
        m.box(0.6, 0.08, 0.52).at(0, HIP - 0.06, 0.08).paint("furPale")
        ruff(m, wide=0.56, deep=0.4)
        hand = arm(m, -1, "iceDeep", "furShade", width=0.52, thick=0.16, forward=30, bend=52)
        with hand, m.group() as rod:
            m.cylinder(0.024, 2.5, 5, top=0.01).at(0, -0.45, 0).paint("birchBark")
            m.cylinder(0.05, 0.08, 6).at(0, -0.1, 0.05).paint("iceBlue")
        rod.at(0, -0.3, 0).tilt(x=128)
        arm(m, 1, "iceDeep", "furShade", width=0.52, thick=0.16, forward=24, bend=30)
    rest.at(0, SEAT - HIP, 0)
    # A bucket of clear water, with a cushion beside it, for guests.
    m.lathe([(0.16, 0), (0.21, 0.3)], 9).at(0.62, 0, 0.0).paint("feltBlue")
    m.cylinder(0.18, 0.02, 9).at(0.62, 0.29, 0.0).paint("poolTurquoise")
    m.box(0.34, 0.09, 0.3).bevel(0.03).turn(14).at(0.66, 0, 0.42).paint("feltRed")
    m.stands(1.3, 0.9, x=0.25)


@head_of("signe")
def signe_head(m, v):
    skull(m, "skinMid")
    eyes(m, y=0.26, height=0.1)
    for x in (-0.16, 0.16):
        m.box(0.09, 0.06, 0.02).at(x, 0.12, FRONT + 0.005).paint("blush")
    m.box(0.12, 0.03, 0.02).at(0, 0.08, FRONT + 0.005).paint("coralDark")
    hair_cap(m, "hairBlond", back=0.34)
    # One long plait over her shoulder, tied off with a hook that has been bent straight.
    for i in range(4):
        m.ball(0.08 - i * 0.008).at(0.24, 0.0 - i * 0.12, 0.14).paint("hairBlond")
    m.box(0.025, 0.18, 0.025).at(0.24, -0.5, 0.17).paint("fishSilver")
    m.lathe([(0.32, 0.42), (0.3, 0.54), (0.18, 0.66), (0.0, 0.7)], 9).paint("furPale")
    m.lathe([(0.345, 0.38), (0.345, 0.48)], 9).paint("iceDeep")


# --- The one who knows it all, on the welt -----------------------------------------------------------


@townsperson("ulla")
def ulla(m, v):
    """Ulla Rime: narrow, white to the ground, holding up a glass dome in both hands as one would hold a full cup."""
    m.lathe([(0.36, 0), (0.29, 0.36), (0.23, HIP + 0.04)], 9).paint("snowLilac")
    m.lathe([(0.375, 0), (0.355, 0.12)], 9).paint("furPale")
    body(m, "snowLilac", width=0.44, depth=0.28, belt="slateViolet")
    for y in (0.18, 0.32):
        m.box(0.05, 0.05, 0.03).at(0, HIP + y, 0.145).paint("slateViolet")
    ruff(m, wide=0.5, deep=0.36)
    arm(m, 1, "snowLilac", "furPale", width=0.44, thick=0.13, forward=58, bend=46)
    arm(m, -1, "snowLilac", "furPale", width=0.44, thick=0.13, forward=58, bend=46)
    y, z = HIP + 0.34, 0.55
    m.box(0.5, 0.05, 0.12).at(0, y - 0.03, z - 0.02).paint("furPale")
    m.lathe([(0.2, 0), (0.2, 0.06), (0.14, 0.08)], 9).at(0, y, z).paint("bogWood")
    m.lathe([(0.15, 0.08), (0.17, 0.2), (0.12, 0.34), (0.0, 0.4)], 9).at(0, y, z).paint("iceSheet")
    m.ball(0.03).at(0, y + 0.39, z).paint("brass")
    # What it is all about, on the glass, where one can see it.
    for i in range(3):
        with m.group() as arms:
            m.box(0.18, 0.026, 0.02).at(0, -0.013, 0).paint("paintBlue")
        arms.tilt(z=i * 60).at(0, y + 0.2, z + 0.17)
    m.stands(0.8, 0.9, z=0.1)


@head_of("ulla")
def ulla_head(m, v):
    skull(m, "skinLight")
    # Both eyes on it, and her mouth quite shut.
    eyes(m, y=0.24, height=0.07, width=0.1)
    for side in (-1, 1):
        m.box(0.11, 0.025, 0.03).tilt(z=side * 16).at(side * 0.11, 0.3, FRONT + 0.005).paint("hairGrey")
    m.box(0.05, 0.03, 0.02).at(0, 0.08, FRONT + 0.005).paint("coralDark")
    hair_cap(m, "snow", back=0.3)
    # A scarf over her nose, pulled down only to speak, and a tall pale hood.
    m.box(HEAD + 0.05, 0.1, 0.46).at(0, -0.03, 0.01).paint("iceDeep")
    m.lathe([(0.33, 0.36), (0.3, 0.52), (0.18, 0.72), (0.0, 0.92)], 8).paint("snowLilac")
    m.lathe([(0.345, 0.34), (0.335, 0.44)], 8).paint("furPale")
    m.ball(0.06).at(0, 0.88, 0).paint("furPale")


# --- Bolt Upright (5.116.1) ----------------------------------------------------------------------------


@townsperson("bolt")
def bolt(m, v):
    """Bolt Upright: a snowman lying on his side, as straight as a rule. What is up for him is to our left (-x)."""
    m.ball(0.5, 2).at(1.16, -0.1, 0).paint("snow")
    m.ball(0.4, 2).at(0.52, -0.06, 0).paint("snow")
    # Buttons in a row down his front, which is this way.
    for x, y, z in ((0.4, 0.31, 0.36), (0.6, 0.31, 0.38), (1.0, 0.36, 0.46), (1.24, 0.36, 0.48)):
        m.ball(0.05).at(x, y - 0.03, z).paint("voidBlack")
    # One twig in the air, and one that keeps hold of the world.
    m.cylinder(0.03, 0.62, 5).tilt(z=14).at(0.5, 0.6, 0).paint("trunk")
    for k in (-26, 38):
        m.cylinder(0.018, 0.2, 4).tilt(z=k).at(0.36, 1.14, 0).paint("trunk")
    m.cylinder(0.03, 0.56, 5).tilt(x=74).at(0.72, 0.08, 0.3).paint("trunk")
    # A scarf, hanging down towards what he calls the side.
    with m.group() as scarf:
        m.lathe([(0.3, 0), (0.3, 0.12)], 9).paint("feltRed")
    scarf.tilt(z=90).at(0.29, 0.33, 0)
    m.box(0.14, 0.04, 0.46).turn(14).at(0.24, 0.0, 0.5).paint("feltRed")
    m.box(0.15, 0.045, 0.08).turn(14).at(0.29, 0.0, 0.7).paint("furPale")
    # Where he rolled, the snow has gone into a ridge.
    m.box(2.2, 0.1, 0.3).bevel(0.04).at(0.6, 0, -0.48).paint("snowShade")
    m.stands(1.9, 0.9, x=0.65)


@head_of("bolt")
def bolt_head(m, v):
    """His head, on its side: the hat is at our left, and one eye is above the other."""
    m.ball(0.33, 2).at(-0.02, -0.5, 0).paint("snow")
    for y, lean in ((-0.07, 16), (-0.28, -16)):
        m.ball(0.05).at(-0.09, y - 0.05, 0.27).paint("voidBlack")
        m.box(0.03, 0.12, 0.03).tilt(z=lean).at(-0.17, y - 0.06, 0.25).paint("trunk")
    m.cone(0.06, 0.36, 6).tilt(x=90).at(-0.01, -0.17, 0.28).paint("coralOrange")
    for x, y in ((0.1, -0.04), (0.14, -0.11), (0.155, -0.19), (0.14, -0.27), (0.1, -0.34)):
        m.ball(0.028).at(x, y - 0.02, 0.25).paint("voidBlack")
    with m.group() as top:
        m.lathe([(0.36, 0), (0.36, 0.05), (0.24, 0.06), (0.23, 0.42), (0.0, 0.43)], 9).paint("voidBlack")
        m.lathe([(0.245, 0.07), (0.24, 0.15)], 9).paint("feltBlue")
    top.tilt(z=90).at(-0.26, -0.17, 0)


# --- The camps -------------------------------------------------------------------------------------------


# Wood, roof, blanket and band, hut by hut, as the huts themselves are painted.
CAMP_DRESS = (
    ("plank", "feltRed", "feltRed", "furPale"),
    ("crate", "feltBlue", "feltBlue", "bootStitch"),
    ("plankDark", "tentOrange", "tentOrange", "ivoryLight"),
    ("boneOld", "tentOrangeDark", "feltBlue", "furPale"),
)


@model("camp-bunk", GROUP, variants=4)
def camp_bunk(m, v):
    """
    A bunk of the climbers under a bit of slanting roof, open to +z, a lamp at its
    foot. The first is all order; the second is roped down; the third is built of
    skis; the last has ribs at its back, and a pair of boots ready.
    """
    wood, roof, cover, band = CAMP_DRESS[v]
    for x in (-1.12, 1.12):
        m.box(0.12, 1.95, 0.12).at(x, 0, -0.5).paint("post")
        m.box(0.12, 1.75, 0.12).at(x, 0, 0.44).paint("post")
    m.box(2.36, 1.7, 0.08).at(0, 0.1, -0.52).paint(wood)
    for y in (0.5, 1.0, 1.5):
        m.box(2.38, 0.05, 0.03).at(0, y, -0.47).paint("post")
    # The roof stays high in front, or nobody would see the bunk under it.
    slab = lambda w, y, h, z: [(-w, y, z), (w, y, z), (w, y + h, z), (-w, y + h, z)]
    m.loft([slab(1.36, 2.04, 0.08, -0.72), slab(1.36, 1.74, 0.08, 0.5)]).paint(roof)
    m.loft([slab(1.3, 2.12, 0.13, -0.7), slab(1.3, 1.86, 0.08, 0.32)]).paint("snow")
    # The bunk itself, along x, its head to the left.
    m.box(2.1, 0.3, 0.84).at(0, 0, -0.02).paint(wood)
    m.box(2.14, 0.08, 0.9).at(0, 0.28, -0.02).paint("post")
    with m.group() as made:
        bedding(m, 0, wide=0.78, long=1.96, cover=cover, band=band)
    made.turn(90).at(0, 0.36, -0.02)
    lamp(m, 1.12, 1.16, 0.62)
    m.light(1.1, 1.2, 0.7)
    if v == 0:
        # A kettle, on your side.
        m.lathe([(0.12, 0), (0.15, 0.1), (0.1, 0.2), (0.0, 0.22)], 8).at(-0.9, 0, 0.7).paint("iron")
        m.box(0.14, 0.05, 0.05).tilt(z=-30).at(-1.06, 0.12, 0.7).paint("iron")
    elif v == 1:
        for x in (-1.4, 1.4):
            m.box(0.05, 1.8, 0.05).tilt(z=(9 if x > 0 else -9)).at(x, 0, 0.3).paint("rope")
            m.box(0.12, 0.2, 0.12).at(x, 0, 0.3).paint("iron")
        m.box(2.2, 0.05, 0.05).at(0, 0.72, 0.46).paint("rope")
    elif v == 2:
        for i, (x, c) in enumerate(((-1.02, "feltRed"), (-0.84, "coralYellow"), (0.86, "feltBlue"), (1.04, "poolTurquoise"))):
            m.box(0.13, 2.4, 0.05).tilt(z=(5, -4, 6, -7)[i]).at(x, 0.05, -0.6).paint(c)
        for x, c in ((-0.5, "feltRed"), (0.55, "feltBlue")):
            m.box(1.0, 0.12, 0.05).at(x, 0.08, 0.44).paint(c)
    else:
        for i, x in enumerate((-0.8, 0.0, 0.8)):
            m.lathe([(0.09, 0), (0.1, 1.2), (0.07, 2.2), (0.03, 2.6)], 6).tilt(x=8).at(x, 0, -0.72).paint(("boneOldShade", "boneOld", "boneOldShade")[i])
        for x in (-0.36, -0.12):
            m.box(0.18, 0.12, 0.34).at(x, 0, 0.72).paint("bootLeather")
            m.box(0.18, 0.26, 0.17).at(x, 0.08, 0.64).paint("bootLeather")
            m.box(0.2, 0.07, 0.19).at(x, 0.32, 0.64).paint("furPale")


@model("camp-stores", GROUP, variants=4)
def camp_stores(m, v):
    """
    The stores of a camp: a counter of crates that faces +z, with a board over it.
    Two have coats on pegs, and two have tubs of bait. What is sold hangs before it.
    """
    wood, roof, cover, band = CAMP_DRESS[v]
    m.box(1.8, 0.78, 0.6).at(0, 0, 0).paint(wood)
    for y in (0.14, 0.46):
        m.box(1.84, 0.12, 0.64).at(0, y, 0).paint("post")
    m.box(1.96, 0.08, 0.76).at(0, 0.78, 0).paint("woodPale")
    for x in (-0.92, 0.92):
        m.box(0.1, 1.95, 0.1).at(x, 0, -0.32).paint("post")
    m.box(2.04, 0.36, 0.08).at(0, 1.62, -0.32).paint(roof)
    m.box(2.1, 0.1, 0.24).at(0, 1.97, -0.32).paint("snow")
    if v in (0, 2):
        for x, c in ((-0.45, "feltBlue"), (0.35, "tentOrange")):
            m.box(0.5, 0.62, 0.18).at(x, 0.94, -0.3).paint(c)
            m.box(0.54, 0.12, 0.22).at(x, 0.92, -0.3).paint("furPale")
            m.box(0.36, 0.12, 0.22).at(x, 1.48, -0.3).paint("furPale")
        # A sign with a coat on it, for those who come from below.
        m.box(0.2, 0.22, 0.02).at(0, 1.68, -0.27).paint("furPale")
        for side in (-1, 1):
            m.box(0.07, 0.18, 0.02).tilt(z=side * -20).at(side * 0.12, 1.72, -0.27).paint("furPale")
        m.box(0.5, 0.1, 0.34).at(0.5, 0.86, 0.06).paint(cover)
        m.box(0.5, 0.08, 0.34).at(0.5, 0.96, 0.06).paint(band)
    else:
        for x, c in ((-0.35, "emberGold"), (0.12, "marrowGlow"), (0.6, "coralOrange")):
            m.lathe([(0.17, 0), (0.2, 0.22), (0.18, 0.24)], 8).at(x, 0.86, 0.02).paint("barrel")
            m.cylinder(0.17, 0.05, 8).at(x, 1.08, 0.02).paint(c)
        # A sign with a worm.
        for i in range(5):
            m.box(0.11, 0.09, 0.02).at(-0.2 + i * 0.1, 1.74 + (0.07 if i % 2 else 0), -0.27).paint("coralPink")
    lamp(m, -0.78, 0.88, 0.14)
    m.light(-0.78, 1.0, 0.36)


# --- What Signe gives, which is not for sale ---------------------------------------------------------------


@bobber("no-hook")
def no_hook(m, v):
    """White, with a small flag that says that there is nothing below."""
    m.ball(0.14, 2).at(0, -0.1, 0).paint("paintWhite")
    m.lathe([(0.145, 0.0), (0.145, 0.05)], 9).paint("iceDeep")
    m.cylinder(0.014, 0.3, 4).at(0, 0.15, 0).paint("birchBark")
    m.box(0.17, 0.11, 0.015).at(0.09, 0.33, 0).paint("sparkWhite")
    m.ball(0.022).at(0.09, 0.365, 0.01).paint("coralRed")


@decor("guest-chair")
def guest_chair(m, v):
    """A chair for a fish: an armchair, small, with a rug before it and a cup on the arm."""
    m.box(0.72, 0.26, 0.6).bevel(0.05).at(0, 0.06, 0).paint("feltRed")
    m.box(0.72, 0.62, 0.18).bevel(0.05).tilt(x=-8).at(0, 0.26, -0.28).paint("feltRed")
    for side in (-1, 1):
        m.box(0.16, 0.3, 0.56).bevel(0.04).at(side * 0.36, 0.22, 0.02).paint("feltRed")
        for z in (-0.22, 0.22):
            m.box(0.07, 0.08, 0.07).at(side * 0.3, 0, z).paint("trunk")
    m.box(0.5, 0.1, 0.46).at(0, 0.32, 0.04).paint("furPale")
    m.lathe([(0.04, 0), (0.06, 0.09)], 7).at(0.36, 0.52, 0.12).paint("paintWhite")
    m.box(0.84, 0.02, 0.44).at(0, 0, 0.56).paint("iceDeep")
    m.box(0.7, 0.025, 0.06).at(0, 0, 0.56).paint("furPale")


@hat("snowdrift")
def hat_snowdrift(m, v):
    """What has settled on whoever sat still for long enough. Somebody has put a flag in it."""
    m.lathe([(0.34, 0), (0.35, 0.09), (0.27, 0.22), (0.13, 0.32), (0.0, 0.34)], 9).at(0, TOP - 0.05, 0).paint("snow")
    m.ball(0.12).at(0.18, TOP + 0.05, 0.1).paint("snow")
    m.lathe([(0.355, 0), (0.35, 0.05)], 9).at(0, TOP - 0.05, 0).paint("canvasBlue").use("tint")
    m.cylinder(0.014, 0.34, 4).at(-0.03, TOP + 0.24, 0).paint("birchBark")
    m.box(0.17, 0.11, 0.015).at(0.06, TOP + 0.45, 0).paint("canvasRed").use("trim")
