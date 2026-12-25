"""
What makes a town of Lee Harbour besides its first houses (task 5.22): five
more of its people, the hat that is always two steps ahead, a door that has no
house any more, the door under the breakwater, and the great jar with the
copper forks that lead the lightning into it.
"""

import math

from kit import model
from place_storm_folk import oilskin, souwester
from townsfolk import FRONT, HEAD, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

GROUP = "place-stormcrown"


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


# --- People --------------------------------------------------------------------------


@townsperson("osanna")
def osanna(m, v):
    """Keeper Osanna: a long pale habit with wax down the front of it, and both hands held round nothing."""
    legs(m, "clothGrey", "bootLeather")
    m.lathe([(0.42, 0), (0.34, 0.5)], 8).at(0, 0.1, 0).paint("moonWhite")
    m.lathe([(0.44, 0), (0.42, 0.08)], 8).at(0, 0.1, 0).paint("clothMustard")
    body(m, "moonWhite", 0.5, 0.34, belt="rope")
    m.box(0.62, 0.2, 0.42).at(0, 1.18, 0).paint("clothMustard")
    for x, long in ((-0.12, 0.34), (0.02, 0.2), (0.13, 0.42)):
        m.box(0.06, long, 0.04).at(x, 0.98 - long, 0.2).paint("lampPaper")
    for s in (-1, 1):
        arm(m, s, "moonWhite", "skinMid", 0.5, 0.16, forward=52, bend=48, out=-4)


@head_of("osanna")
def osanna_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    # A hood, and a snuffer worn on a string where others wear a brooch.
    m.box(HEAD + 0.16, 0.5, 0.42).at(0, 0.1, -0.1).paint("moonWhite")
    m.box(HEAD + 0.18, 0.12, 0.52).at(0, 0.5, -0.04).paint("clothMustard")
    hair_cap(m, "hairGrey", 0.1, 0.1)
    m.cone(0.09, 0.14, 6).at(0.16, 0.62, 0.04).paint("brass")


@townsperson("hugh")
def hugh(m, v):
    """Hugh Battens: broad, in an apron with a row of screws in it, and a screwdriver as long as his arm."""
    legs(m, "clothGrey", "iron", leg=0.22)
    body(m, "clothGreen", 0.72, 0.46, belt="bootLeather")
    m.box(0.56, 0.86, 0.05).at(0, 0.4, 0.25).paint("bootLeatherLight")
    for i in range(5):
        m.box(0.05, 0.13, 0.05).at(-0.2 + i * 0.1, 0.92, 0.28).paint("brass")
        m.box(0.09, 0.03, 0.07).at(-0.2 + i * 0.1, 1.05, 0.28).paint("rockLight")
    right = arm(m, 1, "clothGreen", "skinLight", 0.72, 0.19, forward=44, bend=52)
    with right:
        m.box(0.12, 0.24, 0.12).at(0, -0.5, 0.02).paint("paintRed")
        m.box(0.05, 0.62, 0.05).at(0, -0.28, 0.02).paint("rockLight")
    arm(m, -1, "clothGreen", "skinLight", 0.72, 0.19, forward=12, bend=20)


@head_of("hugh")
def hugh_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    beard(m, "hairDark", 0.12)
    # A flat cap, and a screw behind his ear for later.
    m.box(HEAD + 0.12, 0.12, 0.56).at(0, 0.42, 0.04).paint("clothGrey")
    m.box(HEAD - 0.02, 0.08, 0.4).at(0, 0.53, 0).paint("clothGrey")
    m.box(0.05, 0.05, 0.24).at(0.27, 0.3, 0.02).paint("brass")


@townsperson("dilys-gust")
def dilys_gust(m, v):
    """Dilys Gust: oilskins cut short to run in, a bag that is strapped down twice, and a letter about to be let go."""
    legs(m, "canvasRed", "iron")
    oilskin(m, width=0.56, depth=0.38, low=0.52)
    m.box(0.34, 0.36, 0.22).at(-0.4, 0.5, 0.06).paint("canvasRed")
    m.box(0.36, 0.14, 0.24).at(-0.4, 0.74, 0.06).paint("paintRed")
    m.box(0.08, 0.98, 0.04).tilt(z=-32).at(-0.02, 0.6, 0.21).paint("canvasRed")
    for y in (0.56, 0.7):
        m.box(0.38, 0.03, 0.25).at(-0.4, y, 0.06).paint("rope")
    high = arm(m, 1, "lampYellow", "skinTan", 0.52, 0.16, forward=150, bend=20)
    with high:
        m.box(0.3, 0.04, 0.22).tilt(z=10).at(0, -0.5, 0.02).paint("paintWhite")
        m.box(0.08, 0.05, 0.08).at(0, -0.5, 0.02).paint("paintRed")
    arm(m, -1, "lampYellow", "skinTan", 0.52, 0.16, forward=14, bend=24)


@head_of("dilys-gust")
def dilys_gust_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairGinger", 0.12, 0.2)
    # Two plaits, and both of them blow the same way.
    for z, y in ((0.06, 0.24), (-0.14, 0.18)):
        m.box(0.36, 0.1, 0.1).tilt(z=8).at(-0.42, y, z).paint("hairGinger")
        m.box(0.08, 0.13, 0.13).at(-0.62, y - 0.04, z).paint("paintRed")
    m.box(HEAD + 0.06, 0.14, 0.48).at(0, 0.42, 0).paint("canvasRed")
    m.box(0.36, 0.04, 0.2).at(0, 0.42, 0.3).paint("paintRed")


@townsperson("ivo")
def ivo(m, v):
    """Ivo Eddy: a coat too large and too thin, one boot tied up, and a rod that is still wrapped."""
    legs(m, "clothGrey", "bootLeather", leg=0.15)
    m.box(0.22, 0.05, 0.32).at(0.13, 0.12, 0.02).paint("rope")
    oilskin(m, "stormSlateLight", "stormSlate", width=0.54, depth=0.36, low=0.24)
    m.box(0.5, 0.2, 0.4).at(0, 1.24, 0).paint("clothTeal")
    m.box(0.14, 0.5, 0.05).at(0.12, 0.78, 0.2).paint("clothTeal")
    right = arm(m, 1, "stormSlateLight", "skinLight", 0.5, 0.15, forward=34, bend=44)
    with right:
        m.box(0.09, 1.9, 0.09).at(0, -0.9, 0.02).paint("canvas")
        for i in range(5):
            m.box(0.12, 0.04, 0.12).at(0, -0.7 + i * 0.34, 0.02).paint("rope")
    arm(m, -1, "stormSlateLight", "skinLight", 0.5, 0.15, forward=6, bend=70)


@head_of("ivo")
def ivo_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    hair_cap(m, "hairDark", 0.12, 0.22)
    souwester(m, "stormSlateLight", "stormSlate")
    # A drop, that never falls.
    m.box(0.05, 0.08, 0.05).at(0, 0.32, 0.32).paint("basinShallow")


@townsperson("ferdinand")
def ferdinand(m, v):
    """Ferdinand Mercer: a good coat, and a barometer as big as a pan on his front, on its own chain."""
    legs(m, "clothNavy", "bootLeatherDark", leg=0.17)
    m.box(0.62, 0.34, 0.42).at(0, HIP - 0.24, 0).paint("clothPurple")
    body(m, "clothPurple", 0.58, 0.38)
    m.box(0.2, 0.7, 0.04).at(0, 0.62, 0.2).paint("canvas")
    m.cylinder(0.24, 0.08, 10).tilt(x=90).at(0, 0.92, 0.22).paint("brass")
    m.cylinder(0.19, 0.04, 10).tilt(x=90).at(0, 0.92, 0.29).paint("paintWhite")
    m.box(0.03, 0.17, 0.03).tilt(z=40).at(-0.03, 0.88, 0.33).paint("paintRed")
    for s in (-1, 1):
        m.box(0.04, 0.4, 0.04).tilt(z=s * -20).at(s * 0.17, 1.06, 0.21).paint("sunGold")
    point = arm(m, 1, "clothPurple", "skinDark", 0.58, 0.17, forward=30, bend=110)
    with point:
        m.box(0.05, 0.16, 0.05).at(0, -0.52, 0.02).paint("skinDark")
    arm(m, -1, "clothPurple", "skinDark", 0.58, 0.17, forward=-24, bend=30)


@head_of("ferdinand")
def ferdinand_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairGrey", 0.08, 0.3)
    beard(m, "hairGrey", 0.1)
    # A tall hat, tied on under his chin. It rained yesterday.
    m.cylinder(0.38, 0.05, 10).at(0, 0.44, 0).paint("inkIndigo")
    m.cylinder(0.24, 0.42, 10, top=0.27).at(0, 0.48, 0).paint("inkIndigo")
    m.cylinder(0.26, 0.09, 10).at(0, 0.49, 0).paint("clothMustard")
    m.box(HEAD + 0.03, 0.05, 0.05).at(0, 0.02, FRONT - 0.04).paint("clothMustard")


# --- What stands about -----------------------------------------------------------------


@model("walker-hat", "townsfolk", sits="free")
def walker_hat(m, v):
    """The hat, bowling along on its brim, with a feather that has seen better days."""
    with m.group() as hat:
        m.cylinder(0.3, 0.05, 9).at(0, 0, 0).paint("canvasRed")
        m.cylinder(0.18, 0.22, 9, top=0.15).at(0, 0.05, 0).paint("canvasRed")
        m.cylinder(0.19, 0.07, 9).at(0, 0.06, 0).paint("paintWhite")
        m.box(0.05, 0.3, 0.1).tilt(z=-24).at(0.17, 0.1, 0).paint("sunGold")
    hat.tilt(z=62).at(0.1, 0.32, 0)
    m.stands(0.5)


@thing("storm-door")
def storm_door(m, v):
    """A door in its frame, on its step, with a mat. The house went in the spring."""
    m.box(1.7, 0.2, 1.1).at(0, 0, 0.1).paint("stormSlateTop")
    for s in (-1, 1):
        m.box(0.16, 2.1, 0.24).at(s * 0.56, 0.2, 0).paint("wetCopper")
    m.box(1.44, 0.18, 0.3).at(0, 2.3, 0).paint("wetCopperDark")
    m.box(0.96, 2.08, 0.12).at(0, 0.21, 0).paint("canvasRed")
    for y in (0.5, 1.3):
        for x in (-0.22, 0.22):
            m.box(0.32, 0.56, 0.15).at(x, y, 0).paint("roofDark")
    m.box(0.1, 0.1, 0.24).at(0.36, 1.12, 0).paint("lampYellow")
    m.box(0.3, 0.2, 0.05).at(0, 1.98, 0.08).paint("paintWhite")
    m.box(0.9, 0.04, 0.44).at(0, 0.2, 0.42).paint("clothMustard")
    # What is left of the wall on both sides.
    for i, (x, high) in enumerate(((-0.96, 0.7), (-1.34, 0.36), (0.98, 0.46), (1.32, 0.24))):
        m.box(0.42, high, 0.36).at(x, 0, 0).paint(("stormSlateLight", "stormSlate")[i % 2])


@thing("wave-door")
def wave_door(m, v):
    """A low round-headed door of copper in the foot of the breakwater, green up to its handle, where the sea stands."""
    m.box(2.5, 0.42, 1.1).at(0, 0, -0.3).paint("stormSlateDark")
    for s in (-1, 1):
        m.box(0.56, 1.9, 0.9).at(s * 0.96, 0, -0.35).paint("stormSlateLight")
        m.box(0.5, 0.5, 0.96).at(s * 0.96, 1.86, -0.35).paint("stormSlateDark")
        m.box(0.62, 0.3, 0.98).at(s * 0.96, 0.5, -0.35).paint("stormMoss")
    m.box(1.7, 0.44, 0.9).at(0, 1.98, -0.35).paint("stormSlateLight")
    m.box(1.3, 0.2, 0.94).at(0, 2.42, -0.35).paint("crownGold")
    m.box(1.36, 1.6, 0.2).at(0, 0.38, -0.12).paint("wetCopper")
    m.box(1.38, 0.72, 0.22).at(0, 0.38, -0.12).paint("copperGreen")
    for y in (0.56, 1.0, 1.7):
        m.box(1.4, 0.09, 0.26).at(0, y, -0.12).paint("wetCopperDark")
    m.cylinder(0.17, 0.08, 8).tilt(x=90).at(0.36, 1.26, 0.0).paint("lampYellow")
    m.box(1.6, 0.42, 0.6).at(0, 0, 0.36).paint("stormSlateTop")
    m.box(1.4, 0.05, 0.44).at(0, 0.4, 0.34).paint("basinShallow")


@thing("great-jar")
def great_jar(m, v):
    """A jar taller than two people, in a copper cradle, with a rod down through its lid. The town reads by it."""
    m.cylinder(1.0, 0.24, 10).paint("stormSlateDark")
    m.cylinder(0.86, 0.14, 10).at(0, 0.24, 0).paint("wetCopper")
    m.lathe([(0.62, 0), (0.78, 0.3), (0.78, 1.5), (0.44, 1.95), (0.44, 2.1)], 10).at(0, 0.38, 0).paint("glassPale")
    m.cylinder(0.8, 0.16, 10).at(0, 0.62, 0).paint("wetCopper")
    m.cylinder(0.8, 0.12, 10).at(0, 1.7, 0).paint("wetCopper")
    for i in range(5):
        a = math.radians(i * 72 + 18)
        m.box(0.12, 1.9, 0.12).at(0.82 * math.sin(a), 0.3, 0.82 * math.cos(a)).paint("wetCopperDark")
    m.cylinder(0.54, 0.16, 10).at(0, 2.46, 0).paint("wetCopperDark")
    m.cylinder(0.06, 1.9, 6).at(0, 2.0, 0).paint("crownGold")
    m.ball(0.17, 1).at(0, 3.96, 0).paint("crownGoldLight")
    for s in (-1, 1):
        m.box(0.07, 0.6, 0.07).tilt(z=s * 38).at(s * 0.2, 3.2, 0).paint("crownGold")
    m.box(0.62, 0.34, 0.05).at(0, 0.76, 0.86).paint("paintWhite")
    m.box(0.42, 0.06, 0.02).at(0, 0.94, 0.89).paint("inkIndigo")
    m.box(0.3, 0.05, 0.02).at(0, 0.83, 0.89).paint("inkIndigo")


@thing("jar-light", sits="free")
def jar_light(m, v):
    """What is in the jar while it is full: three bright knots round a stem, and rays out over its shoulder."""
    m.cylinder(0.14, 1.4, 6).at(0, 0.6, 0).paint("lampYellow").use("flame")
    for i in range(3):
        a = math.radians(i * 120)
        m.ball(0.17, 1).at(0.86 * math.sin(a), 0.9 + i * 0.32, 0.86 * math.cos(a)).paint("sparkWhite").use("flame")
        m.box(0.09, 0.09, 0.5).turn(i * 120).at(0.68 * math.sin(a), 2.72, 0.68 * math.cos(a)).paint("lampYellow").use("flame")
    m.ball(0.26, 1).at(0, 3.92, 0).paint("sparkWhite").use("flame")


@thing("ring-buoy", 2, sits="water")
def ring_buoy(m, v):
    """One of the two buoys of a gate: gold on the side of the crown, red on the side of the sea."""
    main, band = (("crownGold", "wetCopperDark"), ("canvasRed", "paintWhite"))[v]
    m.cylinder(0.95, 0.5, 9, top=0.85).at(0, -0.3, 0).paint("stormSlateDark")
    m.cylinder(0.8, 0.34, 9, top=0.6).at(0, 0.2, 0).paint(main)
    m.cylinder(0.46, 1.5, 8, top=0.22).at(0, 0.54, 0).paint(main)
    m.cylinder(0.42, 0.3, 8, top=0.36).at(0, 1.0, 0).paint(band)
    m.cylinder(0.06, 1.4, 6).at(0, 2.0, 0).paint("iron")
    if v == 0:
        for s in (-1, 0, 1):
            m.box(0.14, 0.44 + (0.2 if s == 0 else 0), 0.1).at(s * 0.24, 3.36, 0).paint("crownGoldLight")
        m.box(0.7, 0.16, 0.14).at(0, 3.24, 0).paint("crownGold")
    else:
        m.box(0.92, 0.6, 0.06).at(0.5, 2.8, 0).paint("canvasRed")
        m.box(0.5, 0.3, 0.08).at(0.5, 2.95, 0).paint("paintWhite")


@thing("ring-light", sits="free")
def ring_light(m, v):
    """What blinks on the gate that comes next."""
    m.ball(0.32, 1).at(0, 2.3, 0).paint("sparkWhite").use("flame")


@thing("fork-post")
def fork_post(m, v):
    """A stone with a hole in it and a copper wire down its side: where a fork is set."""
    m.box(0.72, 0.24, 0.72).paint("stormSlateDark")
    m.lathe([(0.28, 0), (0.22, 0.6), (0.3, 0.7), (0.3, 0.84)], 7).at(0, 0.24, 0).paint("stormSlateLight")
    m.cylinder(0.32, 0.08, 7).at(0, 0.78, 0).paint("wetCopper")
    m.cylinder(0.12, 0.03, 6).at(0, 1.07, 0).paint("voidBlack")
    m.box(0.07, 0.9, 0.07).tilt(z=-7).at(0.32, 0.1, 0).paint("wetCopper")
    m.box(0.36, 0.05, 0.09).at(0.5, 0.02, 0).paint("wetCopper")


@thing("copper-fork", sits="free")
def copper_fork(m, v):
    """A fork with two tines, as long as a person, that hums."""
    m.cylinder(0.06, 0.9, 6).at(0, 1.0, 0).paint("wetCopper")
    m.cylinder(0.1, 0.1, 6).at(0, 1.3, 0).paint("crownGold")
    m.box(0.56, 0.1, 0.1).at(0, 1.86, 0).paint("wetCopper")
    for s in (-1, 1):
        m.box(0.09, 0.86, 0.09).at(s * 0.24, 1.88, 0).paint("wetCopper")
        m.box(0.12, 0.14, 0.12).at(s * 0.24, 2.7, 0).paint("lampYellow").use("flame")
