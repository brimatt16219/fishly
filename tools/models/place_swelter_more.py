"""
The other people of Swelter (tasks 5.66.4 and 5.116.4), made as those in
townsfolk.py are, and the few things that their tale puts in the world or
leaves there. Three of them are flowers and one is a stone.
"""

import math

from kit_growth import blade, limb, polar
from place_swelter_insides import sign
from place_swelter_things import thing
from townsfolk import FRONT, HEAD, HIP, arm, body, crate, eyes, hair_cap, head_of, legs, sitting, skull, townsperson

# --- The One Who Was Asked ----------------------------------------------------------


@townsperson("asked")
def asked(m, v):
    """The stone idol: broad, patient, hands folded over a round belly, with a dish for asking on its knees."""
    m.box(2.0, 0.34, 1.5).paint("rustStoneDark")
    m.box(1.7, 0.2, 1.3).at(0, 0.34, 0).paint("rustStone")
    m.lathe([(0.72, 0.5), (0.86, 0.86), (0.74, 1.4), (0.52, 1.72)], 8).scale(1, 1, 0.8).paint("ruinStone")
    for s in (-1, 1):
        m.box(0.5, 0.42, 0.7).at(s * 0.48, 0.5, 0.42).paint("ruinStone")
        m.box(0.3, 0.8, 0.36).tilt(x=-14, z=s * 10).at(s * 0.76, 0.86, 0.1).paint("ruinTop")
        m.box(0.44, 0.22, 0.24).at(s * 0.24, 0.98, 0.62).paint("ruinTop")
    m.lathe([(0.24, 0.92), (0.44, 1.0), (0.46, 1.08)], 9).at(0, 0, 0.72).paint("rustStoneTop")
    m.ball(0.46).scale(1.3, 0.3, 1).at(-0.5, 1.5, -0.2).paint("ruinMossTop")
    m.ball(0.3).scale(1.5, 0.3, 1).at(0.62, 0.5, 0.4).paint("ruinMoss")
    m.stands(1.8, 1.3)


@head_of("asked")
def asked_head(m, v):
    m.lathe([(0.44, 0), (0.54, 0.24), (0.5, 0.66), (0.34, 0.86)], 8).scale(1, 1, 0.86).paint("ruinStone")
    m.box(0.92, 0.14, 0.2).at(0, 0.52, 0.36).paint("ruinTop")
    m.box(0.2, 0.3, 0.2).at(0, 0.24, 0.46).paint("ruinTop")
    for s in (-1, 1):
        m.box(0.24, 0.1, 0.06).at(s * 0.24, 0.4, 0.44).paint("eye")
        m.box(0.09, 0.06, 0.05).at(s * 0.22, 0.42, 0.47).paint("poolMint").use("flame")
        # Where the moss has been worn away under its eyes.
        m.box(0.1, 0.34, 0.04).at(s * 0.26, 0.04, 0.45).paint("ruinDark")
        m.box(0.12, 0.4, 0.16).at(s * 0.52, 0.2, 0.0).paint("ruinTop")
    m.box(0.4, 0.07, 0.06).at(0, 0.12, 0.45).paint("ruinDark")
    m.ball(0.36).scale(1.2, 0.34, 1).at(0.06, 0.8, -0.04).paint("ruinMossTop")
    m.box(0.05, 0.2, 0.05).at(-0.14, 0.86, 0).paint("steamLime").use("leaves")
    m.ball(0.07).at(-0.14, 1.04, 0).paint("steamBloom")


# --- Keeper Placid ------------------------------------------------------------------


@townsperson("placid")
def placid(m, v):
    """Keeper Placid on a tree stump, hands in her sleeves, in a cloak of leaves that has grown to it."""
    m.lathe([(0.5, 0), (0.4, 0.1), (0.38, 0.42)], 9).paint("steamRootTop")
    sitting(m, "nightDeep", "bogWood")
    m.lathe([(0.52, 0.3), (0.42, 0.66), (0.26, 1.16)], 8).scale(1, 1, 0.8).paint("glimMoss")
    for i in range(6):
        a = i / 6 + 0.05
        blade(m, [polar(0.24, a, 1.1), polar(0.44, a, 0.8), polar(0.62, a, 0.34)], (0.1, 0.2, 0.02), "steamGreen" if i % 2 else "glimMossTop", 0.2)
    m.box(0.52, 0.18, 0.2).at(0, 0.72, 0.34).paint("glimMossTop")
    m.stands(0.9)


@head_of("placid")
def placid_head(m, v):
    skull(m, "skinTan")
    for s in (-1, 1):
        # Shut, and quite certain about it.
        m.box(0.11, 0.03, 0.03).at(s * 0.11, 0.22, FRONT).paint("eye")
    m.box(0.12, 0.03, 0.03).at(0, 0.09, FRONT).paint("roofDark")
    hair_cap(m, "hairGrey", back=0.42)
    m.cylinder(0.56, 0.05, 10).at(0, 0.4, 0).paint("reedStem")
    m.cone(0.44, 0.3, 10).at(0, 0.44, 0).paint("thatch")
    for a in (0.1, 0.42, 0.7):
        x, _, z = polar(0.5, a)
        m.box(0.05, 0.12, 0.05).at(x, 0.3, z).paint("poolMint")


# --- The flower people ------------------------------------------------------------------


def stalk_body(m, stem, leaf, high, petal):
    """Somebody who is a flower: a stem in a skirt of its own leaves, with two more for arms."""
    limb(m, [(0, 0, 0, 0.13), (0.05, high * 0.5, 0, 0.1), (0, high, 0, 0.09)], stem, 6)
    for i in range(6):
        a = i / 6 + 0.08
        blade(m, [polar(0.05, a, 0.36), polar(0.34, a, 0.4), polar(0.56, a, 0.02)], (0.08, 0.2, 0.02), leaf if i % 2 else stem, 0.24)
    for s in (-1, 1):
        blade(m, [(s * 0.07, high * 0.74, 0), (s * 0.34, high * 0.86, 0.1), (s * 0.56, high * 0.6, 0.2)], (0.05, 0.13, 0.02), leaf, 0.24)
    m.lathe([(0.1, high - 0.12), (0.2, high)], 7).paint(petal)
    m.stands(0.6)


def flower_head(m, petals, pale, heart, count, long, wide, skin):
    """A face in the middle of its petals, which stand up round it like a ruff."""
    for ring, (colour, reach, tilt) in enumerate(((petals, long, 0.36), (pale, long * 0.74, 0.5))):
        for i in range(count):
            a = (i + ring * 0.5) / count * math.tau
            c, s = math.cos(a), math.sin(a)
            tip = (reach * c, 0.26 + reach * s, -0.12 - 0.1 * ring + tilt * 0.4)
            mid = (reach * 0.6 * c, 0.26 + reach * 0.6 * s, -0.1)
            blade(m, [(0.1 * c, 0.26 + 0.1 * s, -0.08), mid, tip], (0.06, wide, 0.03), colour, 0.16, side=(-s, 0.2) if abs(s) > 0.3 else (0.5, 0.6))
    m.ball(0.23, 1).scale(1, 1, 0.7).at(0, 0.03, 0.02).paint(skin)
    for s in (-1, 1):
        m.box(0.07, 0.09, 0.03).at(s * 0.085, 0.27, 0.19).paint("eye")
    m.box(0.09, 0.03, 0.03).at(0, 0.16, 0.19).paint("roofDark")
    for i in range(5):
        a = (i + 0.5) / 5 * math.pi
        m.box(0.05, 0.05, 0.05).at(0.2 * math.cos(a), 0.42 + 0.06 * math.sin(a), 0.1).paint(heart).use("flame")


@townsperson("corolla")
def corolla(m, v):
    """Madam Corolla: the tallest of them, rose, with a shawl of her own leaves."""
    stalk_body(m, "steamGreen", "steamBright", 1.3, "oddRose")


@head_of("corolla")
def corolla_head(m, v):
    flower_head(m, "oddRose", "blossomLight", "sunGold", 9, 0.62, 0.27, "blossomLight")
    m.box(0.12, 0.03, 0.03).at(0, 0.36, 0.2).paint("coralPink")


@townsperson("sepal")
def sepal(m, v):
    """Mr Sepal: yellow, upright, and buttoned up to the calyx."""
    stalk_body(m, "steamDark", "steamGreen", 1.3, "coralYellow")
    for i in range(4):
        m.box(0.05, 0.05, 0.04).at(0.03, 0.54 + i * 0.17, 0.13).paint("sunGold")


@head_of("sepal")
def sepal_head(m, v):
    flower_head(m, "coralYellow", "wallYellow", "coralOrange", 12, 0.56, 0.17, "wallYellow")
    for s in (-1, 1):
        m.box(0.12, 0.03, 0.04).tilt(z=s * 16).at(s * 0.09, 0.34, 0.19).paint("barrel")
    # A moustache of stamens.
    for s in (-1, 1):
        m.box(0.13, 0.04, 0.05).tilt(z=s * -14).at(s * 0.07, 0.19, 0.21).paint("coralOrange")


@townsperson("bud")
def bud(m, v):
    """Bud: small, blue so far, and on tiptoe."""
    stalk_body(m, "steamBright", "steamLime", 1.08, "steamLime")


@head_of("bud")
def bud_head(m, v):
    # Still half shut: four petals held close, and a tuft where the rest will come.
    for i in range(6):
        a = i / 6
        blade(m, [polar(0.12, a, 0.02), polar(0.27, a, 0.3), polar(0.14, a, 0.62)], (0.08, 0.17, 0.02), "steamBloom" if i % 2 else "lampSky", 0.24, side=None)
    m.ball(0.22, 1).at(0, 0.05, 0.08).paint("lampSky")
    for s in (-1, 1):
        m.box(0.08, 0.12, 0.03).at(s * 0.09, 0.24, 0.29).paint("eye")
        m.box(0.03, 0.04, 0.03).at(s * 0.08, 0.3, 0.31).paint("sparkWhite")
    m.box(0.1, 0.05, 0.03).at(0, 0.13, 0.28).paint("roofDark")
    m.box(0.05, 0.05, 0.05).at(0, 0.66, 0).paint("sunGold").use("flame")


# --- The wardens of the leaf ------------------------------------------------------------------


def warden(m, coat, sash, ladder):
    legs(m, "bootLeatherDark", "iron")
    body(m, coat, width=0.52, depth=0.32, belt="bootLeather")
    m.box(0.12, 0.8, 0.36).tilt(z=-36).at(-0.04, 0.6, 0).paint(sash)
    m.box(0.16, 0.14, 0.04).at(0.12, 1.02, 0.18).paint("sunGold")
    if ladder:
        # He holds their one ladder.
        hand = arm(m, 1, coat, "skinMid", width=0.52, forward=30, bend=60)
        for x in (0.34, 0.62):
            m.box(0.06, 2.3, 0.06).at(x, 0, 0.36).paint("woodPale")
        for i in range(6):
            m.box(0.3, 0.06, 0.06).at(0.48, 0.3 + i * 0.36, 0.36).paint("woodPale")
        arm(m, -1, coat, "skinMid", width=0.52, forward=150, bend=0)
        return hand
    # And he their can of oil.
    arm(m, 1, coat, "skinMid", width=0.52, forward=140, out=14)
    hand = arm(m, -1, coat, "skinMid", width=0.52, forward=26, bend=52)
    with hand:
        m.lathe([(0.12, 0), (0.12, 0.16), (0.04, 0.24)], 8).at(0, -0.56, 0.04).paint("brass")
        m.box(0.03, 0.03, 0.22).at(0, -0.4, 0.16).paint("brass")
    return hand


@townsperson("basil")
def basil(m, v):
    """Basil Frond, warden of the leaf. The right one."""
    warden(m, "clothGreen", "steamVein", True)


@head_of("basil")
def basil_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.1)
    m.box(0.34, 0.07, 0.06).at(0, 0.1, FRONT).paint("hairBrown")
    hair_cap(m, "hairBrown", back=0.2)
    m.cylinder(0.32, 0.16, 8, 0.28).at(0, 0.42, 0).paint("steamDark")
    blade(m, [(0, 0.5, 0.2), (0.1, 0.74, 0.16), (0.3, 0.9, 0.1)], (0.05, 0.14, 0), "steamBright", 0.2)


@townsperson("cyprian")
def cyprian(m, v):
    """Cyprian Frond, warden of the leaf. The other one."""
    warden(m, "steamDark", "tentOrange", False)


@head_of("cyprian")
def cyprian_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.1)
    m.box(0.1, 0.16, 0.06).at(0, -0.02, FRONT).paint("hairBrown")
    hair_cap(m, "hairBrown", back=0.2)
    m.cylinder(0.32, 0.16, 8, 0.28).at(0, 0.42, 0).paint("clothGreen")
    blade(m, [(0, 0.5, 0.2), (-0.1, 0.74, 0.16), (-0.3, 0.9, 0.1)], (0.05, 0.14, 0), "steamLime", 0.2)


# --- The cook, the maker of rods, and Tuck ---------------------------------------------------------


@townsperson("hortensia")
def hortensia(m, v):
    """Hortensia Brew, cook, holding a pot to her with both arms as if it might still be warm."""
    legs(m, "clothGrey", "bootLeatherDark")
    m.lathe([(0.42, 0.2), (0.34, HIP + 0.1)], 8).scale(1, 1, 0.8).paint("canvasRed")
    body(m, "tentOrange", width=0.6, depth=0.38)
    m.box(0.5, 0.9, 0.05).at(0, 0.26, 0.24).paint("canvas")
    for s in (-1, 1):
        arm(m, s, "tentOrange", "skinDark", width=0.6, forward=44, out=-6, bend=58)
    m.lathe([(0.18, 0.72), (0.25, 0.8), (0.25, 1.06), (0.2, 1.1)], 9).at(0, 0, 0.46).paint("iron")
    m.cylinder(0.22, 0.05, 9).tilt(z=9).at(0, 1.1, 0.46).paint("rockDark")
    m.ball(0.05).at(-0.02, 1.14, 0.46).paint("brass")


@head_of("hortensia")
def hortensia_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.1)
    m.box(0.12, 0.03, 0.03).at(0, 0.09, FRONT).paint("roofDark")
    hair_cap(m, "hairDark", back=0.26)
    for s in (-1, 1):
        m.ball(0.12).at(s * 0.27, 0.08, -0.04).paint("hairDark")
    # A cook's hat that the rain has had.
    m.cylinder(0.29, 0.14, 9).at(0, 0.42, 0).paint("canvas")
    m.ball(0.3, 1).scale(1.15, 0.5, 1).at(0.1, 0.5, -0.02).paint("paintWhite")
    m.box(0.2, 0.16, 0.2).at(0.34, 0.4, 0).paint("paintWhite")


@townsperson("calliope")
def calliope(m, v):
    """Calliope Rattan, maker of rods and rain-shakers, one held to her ear and a bundle on her back."""
    legs(m, "clothPurple", "bootLeather")
    m.lathe([(0.36, 0.3), (0.28, HIP + 0.08)], 8).scale(1, 1, 0.8).paint("clothTeal")
    body(m, "clothTeal", width=0.5, depth=0.3, belt="sunGold")
    arm(m, 1, "clothTeal", "skinTan", width=0.5, forward=24, bend=70)
    hand = arm(m, -1, "clothTeal", "skinTan", width=0.5, forward=60, out=10, bend=96)
    with hand:
        m.cylinder(0.06, 0.9, 7).at(0, -0.7, 0.02).paint("reedStem")
        for y in (-0.6, -0.3, 0.0):
            m.cylinder(0.075, 0.06, 7).at(0, y, 0.02).paint("coralOrange")
    for i, (x, lean) in enumerate(((-0.16, 12), (0, -4), (0.14, -16))):
        m.cylinder(0.045, 1.35, 6).tilt(z=lean).at(x, 0.7, -0.24).paint(("woodPale", "reedStem", "crate")[i])


@head_of("calliope")
def calliope_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.1)
    m.box(0.14, 0.03, 0.03).at(0, 0.09, FRONT).paint("roofDark")
    hair_cap(m, "hairDark", back=0.4)
    m.box(HEAD + 0.08, 0.1, 0.48).at(0, 0.34, 0).paint("coralOrange")
    for i in range(3):
        m.box(0.07, 0.5 - 0.08 * i, 0.07).at(-0.16 + i * 0.16, -0.12 + 0.08 * i, -0.28).paint("hairDark")
        m.box(0.09, 0.06, 0.09).at(-0.16 + i * 0.16, -0.12 + 0.08 * i, -0.28).paint("sunGold")


@townsperson("tuck")
def tuck(m, v):
    """Tuck, who is eight, in a coat for somebody who is nine, with a jar."""
    legs(m, "canvasBlue", "parasolRed", hip=0.4, leg=0.17)
    m.box(0.5, 0.56, 0.32).at(0, 0.36, 0).paint("sunGold")
    m.box(0.54, 0.1, 0.36).at(0, 0.3, 0).paint("coralYellow")
    for i in range(3):
        m.box(0.05, 0.05, 0.03).at(0.05, 0.46 + i * 0.14, 0.17).paint("bootLeatherDark")
    for s in (-1, 1):
        arm(m, s, "sunGold", "skinLight", width=0.5, neck=0.92, forward=50, out=-8, bend=40, upper=0.24, lower=0.22)
    m.cylinder(0.1, 0.2, 8).at(0, 0.66, 0.42).paint("poolFilm")
    m.cylinder(0.11, 0.05, 8).at(0, 0.86, 0.42).paint("woodPale")


@head_of("tuck")
def tuck_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.24, height=0.12)
    m.box(0.16, 0.05, 0.03).at(0, 0.07, FRONT).paint("roofDark")
    hair_cap(m, "hairGinger", back=0.24)
    # The hood, up, as he has been told.
    m.box(HEAD + 0.12, 0.12, 0.5).at(0, 0.46, -0.02).paint("sunGold")
    m.box(HEAD + 0.12, 0.5, 0.12).at(0, 0.02, -0.24).paint("sunGold")
    m.pyramid(0.3, 0.2, 0.3).at(0, 0.56, -0.06).paint("coralYellow")
    for s in (-1, 1):
        m.box(0.04, 0.03, 0.02).at(s * 0.15, 0.14, FRONT + 0.01).paint("freckle")


# --- What the tale puts in the world ----------------------------------------------------------------


@thing("asking-light-base", "asking")
def asking_light_base(m, v):
    """A rim of dark stone round one of the five worn signs in the court."""
    for i in range(12):
        a = i / 12 * math.tau
        m.box(0.44, 0.07, 0.12).turn(math.degrees(a)).at(0.84 * math.sin(a), 0, 0.84 * math.cos(a)).paint("rustStoneDark")
    m.stands()


@thing("asking-light", "asking", variants=2, sits="free")
def asking_light(m, v):
    """A thread of water in the rim: still while nobody has said its word, and lit once somebody has."""
    for i in range(8):
        a = i / 8 * math.tau
        part = m.box(0.4, 0.05, 0.1).turn(math.degrees(a)).at(0.68 * math.sin(a), 0, 0.68 * math.cos(a))
        part.paint("poolMint" if v else "fenStoneWet").use("flame" if v else "solid")
    if v:
        m.light(0, 0.04, 0)


@thing("door-rain", "asking", variants=5)
def door_rain(m, v):
    """What stands beside a door of the temple whose rain is back: a stone cup that runs over, under its sign."""
    colour = ("shoreBlue", "canvasBlue", "blush", "steamLime", "dustWhite")[v]
    m.box(0.5, 0.5, 0.4).paint("rustStoneDark")
    m.lathe([(0.12, 0.5), (0.34, 0.72), (0.36, 0.84)], 8).paint("rustStoneTop")
    m.cylinder(0.3, 0.04, 8).at(0, 0.82, 0).paint("poolMint").use("flame")
    for x in (-0.16, 0.04, 0.2):
        m.box(0.09, 0.8, 0.05).at(x, 0.04, 0.3).paint("poolFilm").use("flame")
    m.box(0.56, 0.1, 0.46).at(0, 0, 0).paint(colour)
    m.light(0, 0.84, 0.2)


@thing("shoot-leaf", "dry", sits="free")
def shoot_leaf(m, v):
    """One more leaf on the shoot in the Dry Yard, for the page to set higher each time."""
    limb(m, [(0, -0.26, 0, 0.04), (0, 0.02, 0, 0.035)], "steamLime", 4, "leaves")
    blade(m, [(0, 0, 0), (0.24, 0.2, 0), (0.52, 0.1, 0)], (0.03, 0.15, 0), "steamBright", 0.3)


@thing("shoot-bloom", "dry", sits="free")
def shoot_bloom(m, v):
    """What it was going to be all along."""
    for i in range(7):
        a = i / 7
        blade(m, [polar(0.03, a, 0), polar(0.26, a, 0.16), polar(0.44, a, 0.02)], (0.03, 0.13, 0.02), "sparkWhite" if i % 2 else "poolFilm", 0.2)
    m.ball(0.1).at(0, 0.02, 0).paint("sunGold").use("flame")
    m.light(0, 0.12, 0)


@thing("left-bowl", "asking")
def left_bowl(m, v):
    """The bowl for asking, left before the stone face. Somebody has put a flower in it."""
    m.lathe([(0.12, 0), (0.34, 0.14), (0.4, 0.3)], 10).paint("porcelain")
    m.cylinder(0.35, 0.03, 10).at(0, 0.25, 0).paint("poolTurquoise").use("flame")
    for i in range(5):
        x, _, z = polar(0.13, i / 5)
        m.box(0.12, 0.04, 0.12).turn(i * 72).at(x, 0.28, z).paint("blossom")
    m.box(0.09, 0.07, 0.09).at(0, 0.29, 0).paint("sunGold")


@thing("dry-cup", "town")
def dry_cup(m, v):
    """A cup, the right way up, and still dry."""
    m.lathe([(0.09, 0), (0.15, 0.06), (0.17, 0.2)], 8).paint("coralOrange")
    m.box(0.05, 0.12, 0.1).at(0.19, 0.05, 0).paint("coralOrange")
    m.cylinder(0.13, 0.02, 8).at(0, 0.17, 0).paint("eye")
    m.stands()


@thing("cousins-flower", "huff")
def cousins_flower(m, v):
    """What has come up by the stumps: one flower on a crooked stem, in the way of the light."""
    limb(m, [(0, 0, 0, 0.12), (0.3, 0.8, 0.1, 0.1), (-0.1, 1.5, 0, 0.08), (0.2, 2.0, 0.1, 0.06)], "glimStem", 5)
    for a, y in ((0.1, 0.7), (0.6, 1.2)):
        blade(m, [polar(0.1, a, y), polar(0.44, a, y + 0.24), polar(0.78, a, y)], (0.05, 0.2, 0), "glimMossTop", 0.24)
    for i in range(8):
        a = i / 8
        x, _, z = polar(0.1, a)
        fx, _, fz = polar(0.52, a)
        blade(m, [(0.2 + x, 2.0, 0.1 + z), (0.2 + fx * 0.6, 2.2, 0.1 + fz * 0.6), (0.2 + fx, 2.05, 0.1 + fz)], (0.04, 0.16, 0.02), "nightPetal" if i % 2 else "glimCap", 0.2)
    m.ball(0.14).at(0.2, 1.98, 0.1).paint("glimLight").use("flame")
    m.light(0.2, 2.2, 0.3)
    m.stands(0.5)


@thing("placid-umbrella", "night")
def placid_umbrella(m, v):
    """The one that Henna finished, put up, and moved further left."""
    m.box(0.07, 2.5, 0.07).tilt(z=-6).at(-0.3, 0, 0).paint("woodPale")
    p = lambda t, r: (r * math.cos(t * math.tau), 0, r * math.sin(t * math.tau))
    with m.group() as top:
        for i, colour in enumerate(("parasolRed", "sunGold", "canvasBlue", "parasolRed", "sunGold", "canvasBlue", "parasolRed", "sunGold")):
            a, b = i / 8, (i + 1) / 8
            m.loft([[p(a, 1.3), p((a + b) / 2, 1.16), p(b, 1.3)], [(0, 0.56, 0)] * 3]).paint(colour)
        m.cone(0.07, 0.3, 5).at(0, 0.5, 0).paint("sunGold")
    top.at(0, 2.0, 0)
    m.stands(0.3, None, -0.3, 0)


@thing("dust-jar", "town")
def dust_jar(m, v):
    """A jar of dust on a stool, with TUCK in it, in dust."""
    m.cylinder(0.24, 0.05, 8).at(0, 0.4, 0).paint("woodPale")
    for a in (30, 150, 270):
        m.box(0.06, 0.4, 0.06).at(0.16 * math.cos(math.radians(a)), 0, 0.16 * math.sin(math.radians(a))).paint("crateDark")
    m.cylinder(0.16, 0.34, 8).at(0, 0.45, 0).paint("poolFilm")
    m.cylinder(0.165, 0.18, 8).at(0, 0.46, 0).paint("dustWhite")
    m.cylinder(0.17, 0.06, 8).at(0, 0.79, 0).paint("woodPale")
    for i, h in enumerate((0.12, 0.09, 0.1, 0.12)):
        m.box(0.03, h, 0.02).at(-0.08 + i * 0.055, 0.49, 0.16).paint("bootLeatherDark")


@thing("drift-stick")
def drift_stick(m, v):
    """What has come out of the last jug: a long dry stick, humming a little, at the edge of the water."""
    m.cylinder(0.07, 1.5, 7).tilt(x=84).at(0, 0.07, -0.7).paint("reedStem")
    for z in (-0.4, 0.05, 0.5):
        m.cylinder(0.09, 0.08, 7).tilt(x=84).at(0, 0.09, z).paint("poolTurquoise")
    m.box(0.09, 0.09, 0.09).at(0, 0.2, 0.86).paint("poolMint").use("flame")
    m.light(0, 0.2, 0.4)
    m.stands(0.4)
