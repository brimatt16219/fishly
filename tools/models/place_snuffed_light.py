"""
The Snuffed Light (task 4.2): what is left of a lighthouse that burnt down like
a candle, in a ring of flat rocks, with the snuffer that put it out. Its
outlines are in packages/content/src/places/snuffedLight.json and where
everything stands is in snuffedLight.ts beside it. The flame and the beam are
the page's (apps/client/src/isles/Beam.ts).
"""

import math

from kit import grow, model
from near_kit import outline, ring, shapes

_SHAPE = shapes("snuffedLight")
GROUP = "islet-hollowkeel-light"
ROCK = 0.6


def snuffed(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


@snuffed("isle-snuffed-light", sits="water")
def isle_snuffed_light(m, v):
    for i, (name, corners) in enumerate(_SHAPE["land"].items()):
        stone = m.uneven(outline(corners), 1.9, 0.12)
        m.land(grow(stone, 0.28), 0.16, -0.9, 0.5).paint("dropRock")
        m.land(stone, ROCK, 0.08, 0.22).paint("rockDark" if i % 2 else "rock")
        # Worn paler on top, each a little off its middle.
        x = sum(px for px, _ in stone) / len(stone) + m.between(-0.3, 0.3)
        z = sum(pz for _, pz in stone) / len(stone) + m.between(-0.3, 0.3)
        small = [(x + (px - x) * 0.62, z + (pz - z) * 0.62) for px, pz in stone]
        m.land(small, ROCK + 0.02, ROCK - 0.08, 0.06).paint("rockLight" if i % 2 else "rockDark")
    # Between them it is shallow enough to wade, on pale sand.
    m.land(ring(13.2, 26), -0.42, -1.5, 2.4).paint("seabed")
    m.land(ring(16.5, 20), -1.5, -3.2, 5).paint("seabedDeep")
    m.land(ring(24, 18), -3.2, -6.5, 8).paint("dropRock")


@snuffed("candle-tower")
def candle_tower(m, v):
    """The tower, its stripes faded and its top run down like wax. Its door faces +z."""
    sides = 12
    for low, high, near, far, colour in (
        (0.0, 0.5, 2.35, 2.2, "rockDark"), (0.5, 1.7, 2.1, 2.0, "ivory"), (1.7, 2.7, 2.02, 1.93, "roof"),
        (2.7, 3.7, 1.92, 1.85, "ivory"), (3.7, 4.4, 1.86, 1.8, "roof"),
    ):
        m.cylinder(near, high - low, sides, top=far).at(0, low, 0).paint(colour)
    # Soot, up the side towards the sea.
    for a, y, high, wide in ((20, 2.4, 2.2, 0.5), (34, 1.5, 3.0, 0.6), (48, 2.0, 2.8, 0.55), (60, 2.9, 1.9, 0.5)):
        x, z = math.cos(math.radians(a)), math.sin(math.radians(a))
        m.box(wide, high, 0.12).at(x * 2.03, y, z * 2.03).turn(90 - a).paint("eye" if a in (34, 48) else "clothGrey")
    # The wick, thick as a mast, and the lamp somebody hung on it.
    m.cylinder(0.24, 0.8, 7, top=0.2).at(0, 4.6, 0).paint("eye")
    m.cylinder(0.62, 0.14, 8).at(0, 5.2, 0).paint("bronzeDark")
    for a in range(45, 405, 90):
        x, z = 0.5 * math.cos(math.radians(a)), 0.5 * math.sin(math.radians(a))
        m.box(0.09, 1.0, 0.09).at(x, 5.3, z).paint("bronze")
    m.cylinder(0.4, 0.7, 8, top=0.34).at(0, 5.34, 0).paint("lanternUnlit")
    m.cylinder(0.66, 0.1, 8, top=0.6).at(0, 6.26, 0).paint("bronzeDark")
    m.cone(0.6, 0.42, 8).at(0, 6.36, 0).paint("bronze")
    # A door nobody has the key to, and two slits of windows.
    m.box(1.0, 1.7, 0.3).at(0, 0.3, 2.0).paint("rockDark")
    m.box(0.76, 1.5, 0.1).at(0, 0.32, 2.14).paint("canvasBlue")
    m.box(0.08, 0.1, 0.06).at(0.24, 1.0, 2.2).paint("brass")
    for a, y in ((130, 2.5), (72, 3.2)):
        x, z = math.cos(math.radians(a)), math.sin(math.radians(a))
        m.box(0.3, 0.62, 0.14).at(x * 1.95, y, z * 1.95).turn(90 - a).paint("eye")


@snuffed("candle-wax")
def candle_wax(m, v):
    """The tower's top, a lip of wax with a hollow in it, what has run down its sides, and where that got to."""
    m.lathe([(1.86, 4.3), (2.02, 4.6), (1.86, 5.0), (1.5, 5.1), (1.1, 4.75), (0.0, 4.7)], 12).paint("ivoryLight")
    for a, long, wide in (
        (10, 1.9, 0.6), (75, 2.9, 0.62), (112, 1.3, 0.5), (150, 2.2, 0.66), (190, 1.0, 0.5),
        (230, 2.6, 0.6), (300, 3.2, 0.64), (335, 1.1, 0.5),
    ):
        x, z = math.cos(math.radians(a)), math.sin(math.radians(a))
        m.box(wide, long, 0.3).at(x * 1.93, 4.75 - long, z * 1.93).turn(90 - a).paint("ivoryLight")
        m.ball(wide * 0.56, 1).scale(1, 1.1, 0.8).at(x * 1.98, 4.55 - long, z * 1.98).turn(90 - a).paint("ivory")
    with m.group() as below:
        for x, z, size in ((0, 0, 0.9), (0.7, 0.35, 0.55), (-0.6, 0.45, 0.5)):
            m.land([(x + px * size, z + pz * size * 0.8) for px, pz in m.uneven(ring(1, 9), 9, 0.08)], 0.09, 0.0, 0.08).paint(
                "ivoryLight"
            )
        m.lathe([(0.22, 0.05), (0.14, 0.2), (0.0, 0.28)], 7).at(0.2, 0, 0.1).paint("ivoryLight")
    below.at(-1.9, 0, 2.3).turn(20)


@snuffed("lamp-ladder")
def lamp_ladder(m, v):
    """The way up to the lamp, for whoever has a head for it. Its foot is before the wall, which is behind it."""
    with m.group() as ladder:
        for x in (-0.24, 0.24):
            m.box(0.08, 4.9, 0.08).at(x, 0, 0).paint("plankDark")
        for i in range(11):
            m.box(0.5, 0.07, 0.07).at(0, 0.3 + i * 0.42, 0.02).paint("woodPale")
    ladder.at(0, 0, 0).tilt(x=-4)


@snuffed("giant-snuffer")
def giant_snuffer(m, v):
    """A candle-snuffer big enough for the tower, laid down when it had done. Its handle runs out along +z."""
    with m.group() as cone:
        m.lathe([(1.75, 0), (1.8, 0.18), (1.62, 0.3), (0.95, 1.9), (0.42, 2.7), (0.0, 3.0)], 12).paint("brass")
        m.lathe([(1.83, 0.02), (1.86, 0.2)], 12).paint("bronzeDark")
        m.cylinder(1.5, 0.06, 12).at(0, -0.04, 0).paint("eye")
        m.lathe([(1.36, 0.95), (1.32, 1.12)], 12).paint("bronzeDark")
    cone.at(0, 1.64, -1.6).tilt(x=98)
    # The handle comes off its crown and lies along the rock.
    for i, (y, z) in enumerate(((1.2, 1.3), (0.95, 2.2), (0.6, 3.1), (0.3, 4.0))):
        m.box(0.36, 0.36, 1.06).at(0, y, z).tilt(x=16).paint("brass" if i % 2 else "bronze")
    for i in range(8):
        a = i / 8 * math.tau
        m.box(0.3, 0.26, 0.62).at(0.62 * math.sin(a), 0.06, 5.0 - 0.62 * math.cos(a)).turn(90 - math.degrees(a)).paint("brass")


@snuffed("giant-match")
def giant_match(m, v):
    """The match it was lit with, once, burnt most of the way. It lies along z."""
    for i in range(4):
        m.box(0.44, 0.42, 1.12).at(0, 0, 2.2 - i * 1.1).paint("woodPale" if i % 2 else "crate")
    m.box(0.4, 0.4, 0.9).at(0.03, 0.02, -2.1).turn(3).paint("bogWood")
    m.box(0.34, 0.36, 0.9).at(0.12, 0.1, -2.9).turn(9).tilt(x=8).paint("eye")
    m.ball(0.34, 1).scale(1, 0.9, 1.3).at(0.24, 0.12, -3.5).paint("belowRock")


@snuffed("tower-rubble", 2)
def tower_rubble(m, v):
    """Pieces of the wall, stripes and all."""
    for x, z, wide, high, turn, lean, colour in (
        ((0, 0, 1.3, 0.8, 10, 8, "ivory"), (0.95, 0.5, 0.8, 0.6, 60, -10, "roof"), (-0.7, 0.75, 0.6, 0.45, 30, 12, "ivoryDark")),
        ((0, 0, 1.1, 1.0, -20, -8, "roof"), (-0.95, 0.2, 0.9, 0.5, 40, 6, "ivory"), (0.4, 0.9, 0.5, 0.4, 0, 0, "ivoryDark")),
    )[v]:
        m.box(wide, high, 0.55).at(x, -0.06, z).turn(turn).tilt(z=lean).paint(colour)
        m.box(wide * 0.8, high * 0.7, 0.62).at(x, 0, z).turn(turn).tilt(z=lean).paint("rockDark")


@snuffed("lamp-filler")
def lamp_filler(m, v):
    """A pipe up the wall to the lamp, with a brass funnel to pour oil in and a red cap on a chain."""
    m.box(0.12, 1.9, 0.12).at(0, 0, -0.16).paint("bronzeDark")
    m.box(0.12, 0.12, 0.34).at(0, 0.78, 0).paint("bronzeDark")
    m.lathe([(0.07, 0.8), (0.1, 0.95), (0.24, 1.12), (0.22, 1.14)], 8).at(0, 0, 0.14).paint("brass")
    m.cylinder(0.16, 0.08, 8).at(0.26, 0.52, 0.12).tilt(z=70).paint("canvasRed")
    m.box(0.03, 0.4, 0.03).at(0.22, 0.6, 0.12).tilt(z=10).paint("iron")


@snuffed("sea-thrift", 2)
def sea_thrift(m, v):
    """Sea pinks, which ask for nothing but a crack in a rock."""
    for i in range((3, 4)[v]):
        x, z = m.between(-0.4, 0.4), m.between(-0.35, 0.35)
        m.ball(0.2, 1).scale(1.3, 0.6, 1.2).at(x, -0.04, z).paint("fenMoss" if i % 2 else "leaves")
        for _ in range(3):
            px, pz, tall = x + m.between(-0.18, 0.18), z + m.between(-0.16, 0.16), m.between(0.22, 0.34)
            m.box(0.03, tall, 0.03).at(px, 0.05, pz).paint("reedStem")
            m.ball(0.075).at(px, tall + 0.02, pz).paint("blossom" if i % 2 else "coralPink").use("leaves")
