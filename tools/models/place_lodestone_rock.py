"""
Lodestone Rock (task 5.23): a ring of grey rock round a pool, a black stone in the middle of
it, and everything of iron that has ever come by, standing on end and pointing at it.

Its outlines are game data in packages/content/src/places/lodestoneRock.json, round the
place's own middle; what stands where is in lodestoneRock.ts beside it.
"""

import json
import math
import os

from insides import slab
from kit import grow, model
from townsfolk import FRONT, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "lodestoneRock.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-lodestone-rock"
LAWN = 0.95


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


@here("isle-lodestone-rock", sits="water")
def isle_lodestone_rock(m, v):
    """The ring: slate at the foot, pale rock on top with streaks of rust that all run inwards, and a deep round pool."""
    land = [tuple(c) for c in SHAPE["land"]]
    pool = [tuple(c) for c in SHAPE["lagoon"]]
    m.land(m.uneven(grow(land, 4), 6, 0.7), -1.6, -6, 6).paint("seabedDeep")
    m.land(m.uneven(grow(land, 1.4), 4, 0.4), -0.2, -2.6, 1.6).paint("stormSlateDark")
    slab(m, grow(land, 0.4), LAWN - 0.35, 1.6, [grow(pool, 0.2)]).paint("stormSlate")
    slab(m, land, LAWN, 0.4, [grow(pool, 0.1)]).paint("stormSlateTop")
    slab(m, grow(pool, 0.5), LAWN + 0.04, 0.1, [pool]).paint("rustStone")
    slab(m, grow(pool, 0.2), LAWN + 0.08, 0.08, [grow(pool, -0.06)]).paint("stormSlateLight")
    # Its bed goes in rings, darker to the stone. All of it lies above the sea, which would foam over it.
    for by, y, colour in ((0.2, -0.8, "stormShallow"), (-2.2, -0.78, "stormSea"), (-5.0, -0.76, "stormSlateDeep"), (-7.6, -0.74, "blackSandDark")):
        slab(m, grow(pool, by), LAWN + y, 0.16).paint(colour)
    # Rust, washed off everything, in streaks towards the middle.
    for i in range(34):
        a = i * math.tau / 34 + m.between(-0.06, 0.06)
        q = m.between(12.6, 15.4)
        x, z = q * math.sin(a), q * math.cos(a)
        m.box(m.between(0.16, 0.34), 0.05, m.between(0.9, 2.0)).turn(math.degrees(a)).at(x, LAWN, z).paint(m.pick(("rustStone", "rustStoneTop", "stormSlateLight")))
    # Tacks and needles in the ground, leaning in.
    for i in range(24):
        a = i * 2.399
        q = m.between(12.4, 15.6)
        if abs(math.sin(a) * q) < 2.4 and math.cos(a) > 0:
            continue
        m.pyramid(0.12, m.between(0.3, 0.5), 0.12).tilt(x=-34).turn(math.degrees(a)).at(q * math.sin(a), LAWN - 0.04, q * math.cos(a)).paint(m.pick(("iron", "stormSlateDeep", "rockLight")))
    for (ax, az), (bx, bz) in zip(land, land[1:] + land[:1]):
        for t in (0.25, 0.75):
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            if z > 14 and abs(x) < 5:
                continue
            m.rock(m.between(0.7, 1.3), 0.24).at(x * 1.05, -0.4, z * 1.05).paint(m.pick(("stormSlate", "stormSlateDark", "stormSlateLight")))


def _bristle(m, x, y, z, turn, lean, long, thick=0.1):
    """A nail that stands out of something: a shank and a head."""
    with m.group().tilt(x=lean).turn(turn).at(x, y, z):
        m.box(thick, long, thick).paint("iron")
        m.box(thick * 2.6, thick * 0.8, thick * 2.6).at(0, long, 0).paint("stormSlateLight")


@here("lodestone", sits="free")
def lodestone(m, v):
    """The black stone: a leaning block four metres high with facets, and nails, spoons, a horseshoe, a ladle and an anchor stuck all over it."""
    m.loft([
        [(-1.9, -1.2, -1.5), (1.7, -1.2, -1.7), (2.0, -1.2, 1.3), (-1.4, -1.2, 1.8)],
        [(-1.7, 0.6, -1.4), (1.6, 0.6, -1.5), (1.8, 0.6, 1.2), (-1.3, 0.6, 1.6)],
        [(-1.0, 3.0, -1.2), (1.4, 2.7, -1.2), (1.3, 2.6, 0.8), (-0.8, 3.0, 1.0)],
        [(-0.2, 4.2, -0.8), (0.7, 3.9, -0.8), (0.7, 3.8, 0.1), (-0.1, 4.1, 0.2)],
    ]).paint("blackSand")
    m.loft([
        [(-0.9, 0.7, 1.52), (0.9, 0.7, 1.36), (1.0, 0.7, 1.42), (-0.9, 0.7, 1.62)],
        [(-0.5, 2.6, 0.98), (0.8, 2.3, 0.94), (0.8, 2.3, 1.02), (-0.5, 2.6, 1.08)],
    ]).paint("blackSandLight")
    for x, y, z, turn, lean, long in (
        (-0.9, 1.2, 1.4, -20, 70, 0.7), (0.5, 1.0, 1.35, 15, 76, 0.8), (1.5, 1.3, 0.7, 70, 64, 0.7),
        (-0.2, 2.0, 1.2, 0, 60, 0.7), (0.9, 2.1, 0.9, 30, 58, 0.6), (-1.1, 2.1, 0.6, -60, 58, 0.7),
        (1.3, 2.4, -0.2, 90, 50, 0.7), (-0.6, 3.0, 0.7, -30, 40, 0.6), (0.4, 3.0, 0.6, 20, 38, 0.6),
        (-1.4, 1.0, -0.5, -90, 66, 0.7), (0.2, 3.9, -0.3, 0, 6, 0.7), (0.6, 3.6, -0.6, 120, 24, 0.5),
    ):
        _bristle(m, x, y, z, turn, lean, long)
    # A horseshoe, a ladle, and a frying pan with an egg in it.
    for a in range(-120, 121, 40):
        r = math.radians(a)
        m.box(0.14, 0.2, 0.08).tilt(z=-a).at(0.1 + 0.26 * math.sin(r), 1.5 + 0.26 * math.cos(r), 1.44).paint("rockLight")
    m.cylinder(0.3, 0.08, 9).tilt(x=74).at(-0.85, 1.75, 1.22).paint("stormSlateDeep")
    m.cylinder(0.13, 0.1, 7).tilt(x=74).at(-0.85, 1.77, 1.24).paint("paintWhite")
    m.ball(0.06).at(-0.85, 1.76, 1.36).paint("lampYellow")


@here("lode-nails", variants=2, sits="free")
def lode_nails(m, v):
    """A shoal of nails on a hump of slag in the pool, all leaning the same way: to the stone, which is at +z."""
    m.rock(0.8, 0.2).scale(1.5, 0.5, 1.1).at(0, -0.42, 0).paint("rustStoneDark")
    m.rock(0.5, 0.2).scale(1.4, 0.5, 1).at(-0.7, -0.3, 0.3).paint("rustStone")
    spots = [(-0.8, 0.1), (-0.45, -0.3), (-0.1, 0.2), (0.25, -0.25), (0.6, 0.15), (0.9, -0.2), (-0.6, 0.5), (0.3, 0.45)]
    for i, (x, z) in enumerate(spots):
        _bristle(m, x if v == 0 else -x, -0.3, z, 0, 38 + (i * 7) % 12, 0.8 + (i * 0.37) % 0.6, 0.12)


@here("lode-anchor", variants=2, sits="free")
def lode_anchor(m, v):
    """An anchor in the pool that stands on its crown and leans to the stone at +z, with some of its chain up in the air after it."""
    m.rock(0.7, 0.2).scale(1.5, 0.5, 1.1).at(0, -0.42, -0.1).paint("stormSlateDark")
    colour, bright = (("iron", "stormSlateLight"), ("rustStoneDark", "rustStone"))[v]
    with m.group().tilt(x=24).at(0, -0.3, 0):
        m.box(0.2, 2.1, 0.2).paint(colour)
        m.box(1.2, 0.14, 0.14).at(0, 1.6, 0).paint("plankDark")
        for side in (-1, 1):
            m.box(0.8, 0.2, 0.2).tilt(z=side * 28).at(side * 0.4, 0.1, 0).paint(colour)
            m.pyramid(0.34, 0.4, 0.22).at(side * 0.78, 0.36, 0).paint(bright)
        for i in range(4):
            wide = i % 2
            m.box(0.24 if wide else 0.1, 0.24, 0.1 if wide else 0.24).at(0, 2.1 + i * 0.22, i * 0.05).paint(bright if wide else colour)


@here("lode-spur")
def lode_spur(m, v):
    """The piece of black rock that the knight leans on, with some of the kitchen of a castle on it round him."""
    m.loft([
        [(-1.3, 0, -0.7), (1.4, 0, -0.8), (1.3, 0, 0.45), (-1.2, 0, 0.5)],
        [(-1.0, 1.6, -0.6), (1.2, 1.7, -0.6), (1.0, 1.7, 0.36), (-0.9, 1.6, 0.38)],
        [(-0.3, 2.7, -0.4), (0.7, 2.5, -0.4), (0.6, 2.5, 0.1), (-0.3, 2.7, 0.1)],
    ]).paint("blackSand")
    m.box(0.5, 0.04, 1.2).at(1.5, 0, 0.1).paint("blackSandLight")
    for x, y, turn, long in ((-0.95, 1.2, -20, 0.5), (1.0, 1.3, 20, 0.5), (-0.7, 1.9, -30, 0.4), (0.7, 2.1, 25, 0.45), (1.1, 0.6, 30, 0.4)):
        _bristle(m, x, y, 0.32, turn, 66, long, 0.09)
    m.cylinder(0.26, 0.08, 9).tilt(x=84).at(-0.95, 0.65, 0.5).paint("stormSlateDeep")
    m.box(0.06, 0.5, 0.05).at(-0.95, 0.9, 0.5).paint("stormSlateDeep")
    m.box(0.34, 0.42, 0.08).at(0.02, 2.0, 0.2).paint("rockLight")
    # His shoes, of birch, side by side.
    for x in (0.75, 1.0):
        m.box(0.18, 0.14, 0.4).at(x, 0, 0.95).paint("woodPale")
        m.box(0.12, 0.05, 0.16).at(x, 0.12, 0.86).paint("plankDark")


@here("lode-scrap", variants=3)
def lode_scrap(m, v):
    """What the stone has caught, on the ring: a heap with spoons, one with horseshoes and a key, and one with kettles. All of it leans to +z."""
    m.rock(0.75, 0.24).scale(1.3, 0.55, 1).at(0, 0.05, 0).paint("rustStoneDark")
    m.rock(0.5, 0.24).scale(1.2, 0.6, 1).at(0.6, 0.05, 0.2).paint("rustStone")
    m.rock(0.45, 0.24).scale(1.2, 0.6, 1).at(-0.7, 0.03, 0.1).paint("stormSlateDark")
    if v == 0:
        for i in range(6):
            with m.group().tilt(x=34).turn(-20 + i * 9).at(-0.75 + i * 0.3, 0.4, (i % 2) * 0.3):
                m.box(0.08, 0.7, 0.06).paint("moonWhite" if i % 2 else "rockLight")
                m.box(0.2, 0.26, 0.08).at(0, 0.66, 0).paint("moonWhite" if i % 2 else "rockLight")
    elif v == 1:
        for x, y, z in ((-0.6, 0.45, 0.3), (0.6, 0.55, 0.34)):
            for a in range(-120, 121, 48):
                r = math.radians(a)
                m.box(0.14, 0.22, 0.09).tilt(z=-a).at(x + 0.27 * math.sin(r), y + 0.27 * math.cos(r), z).paint("rockLight")
        with m.group().tilt(x=34).at(0, 0.2, 0.2):
            m.box(0.12, 1.0, 0.1).paint("crownGoldDark")
            m.box(0.34, 0.12, 0.1).at(0.14, 0.06, 0).paint("crownGoldDark")
            m.box(0.28, 0.1, 0.1).at(0.12, 0.3, 0).paint("crownGoldDark")
            m.box(0.42, 0.34, 0.1).at(0, 0.95, 0).paint("crownGold")
    else:
        for x, z, s, colour in ((-0.45, 0.2, 1.0, "wetCopper"), (0.45, 0.35, 0.8, "stormSlateDeep")):
            with m.group().tilt(x=26).at(x, 0.32, z):
                m.lathe([(0.24 * s, 0), (0.32 * s, 0.18 * s), (0.22 * s, 0.4 * s), (0.06 * s, 0.46 * s)], 9).paint(colour)
                m.box(0.09 * s, 0.09 * s, 0.34 * s).at(0, 0.2 * s, 0.32 * s).paint(colour)
                m.box(0.42 * s, 0.06, 0.06).at(0, 0.62 * s, 0).paint("iron")
                for side in (-0.18, 0.18):
                    m.box(0.05, 0.28 * s, 0.05).at(side * s, 0.36 * s, 0).paint("iron")
        for x in (-0.9, 0.0, 0.95):
            _bristle(m, x, 0.15, -0.1, 0, 34, 0.7)


@here("lode-table")
def lode_table(m, v):
    """A table of planks and pegs with ten compasses on it. Nine needles point one way, and one another."""
    m.box(2.0, 0.1, 1.0).at(0, 0.72, 0).paint("woodPale")
    for x in (-0.8, 0.8):
        for z in (-0.36, 0.36):
            m.box(0.12, 0.72, 0.12).at(x, 0, z).paint("plank")
    m.box(1.6, 0.08, 0.08).at(0, 0.3, 0).paint("plank")
    for i in range(10):
        x, z = -0.76 + (i % 5) * 0.38, -0.22 + (i // 5) * 0.46
        m.cylinder(0.15, 0.08, 6).at(x, 0.82, z).paint("brass")
        m.box(0.2, 0.09, 0.2).at(x, 0.82, z).paint("paintWhite")
        m.box(0.05, 0.03, 0.18).turn(200 if i != 8 else 20).at(x, 0.91, z).paint("paintRed" if i == 8 else "inkIndigo")


@here("lode-cabin")
def lode_cabin(m, v):
    """The cobbler's: a small house pegged from planks and shingles without one nail, a wooden shoe as a sign, and a pot of flowers at the window."""
    m.box(3.4, 0.2, 2.6).paint("stormPlankDark")
    m.box(3.0, 2.0, 2.2).at(0, 0.2, 0).paint("plank")
    for i in range(7):
        m.box(0.06, 2.0, 0.05).at(-1.35 + i * 0.45, 0.2, 1.11).paint("plankDark")
    m.prism(2.9, 1.2, 3.6).turn(90).at(0, 2.2, 0).paint("thatch")
    m.box(3.7, 0.12, 0.3).at(0, 3.32, 0).paint("thatchWet")
    m.box(0.84, 1.6, 0.08).at(-0.7, 0.2, 1.13).paint("woodPale")
    m.box(0.68, 1.46, 0.1).at(-0.7, 0.24, 1.13).paint("clothGreen")
    m.box(0.06, 0.18, 0.06).at(-0.44, 0.9, 1.2).paint("woodPale")
    m.box(0.86, 0.74, 0.08).at(0.7, 0.95, 1.13).paint("woodPale")
    m.box(0.68, 0.56, 0.1).at(0.7, 1.04, 1.13).paint("window").use("window")
    m.box(0.8, 0.18, 0.24).at(0.7, 0.72, 1.24).paint("roof")
    for x, colour in ((0.42, "blossom"), (0.7, "sunGold"), (0.98, "blossomLight")):
        m.ball(0.13).at(x, 0.94, 1.26).paint(colour)
    # The sign: one shoe, as long as an arm.
    m.box(0.08, 0.08, 0.9).at(1.35, 2.15, 1.5).paint("post")
    m.box(0.26, 0.24, 0.72).at(1.35, 1.6, 1.62).paint("woodPale")
    m.box(0.24, 0.14, 0.26).at(1.35, 1.82, 1.42).paint("woodPale")
    m.box(0.04, 0.24, 0.04).at(1.35, 1.94, 1.62).paint("rope")


@here("lode-lamp")
def lode_lamp(m, v):
    """A lamp of wood and horn: no other kind stays where it is put."""
    m.cylinder(0.26, 0.14, 7).paint("plankDark")
    m.box(0.16, 1.2, 0.16).at(0, 0.12, 0).paint("woodPale")
    m.box(0.44, 0.08, 0.44).at(0, 1.3, 0).paint("plank")
    m.box(0.3, 0.34, 0.3).at(0, 1.38, 0).paint("lantern").use("lamp")
    m.pyramid(0.54, 0.26, 0.54).at(0, 1.72, 0).paint("plankDark")
    m.light(0, 1.55, 0)


# --- Its people --------------------------------------------------------------------------


@townsperson("sir-tancred")
def sir_tancred(m, v):
    """Sir Tancred Tinn: a suit of plate, polished in front, a red tabard gone pink, one spoon still on his shoulder, and one arm on his hip as if he had put it there."""
    legs(m, "rockLight", "stormSlateDeep", leg=0.21)
    for x in (-0.13, 0.13):
        m.ball(0.13).at(x, 0.32, 0.06).paint("moonWhite")
    body(m, "rockLight", width=0.58, depth=0.38, belt="bootLeatherDark")
    m.box(0.36, 0.66, 0.05).at(0, 0.42, 0.2).paint("oddRose")
    m.box(0.1, 0.4, 0.03).at(0, 0.6, 0.235).paint("crownGold")
    m.box(0.26, 0.1, 0.03).at(0, 0.76, 0.235).paint("crownGold")
    for x in (-0.34, 0.34):
        m.ball(0.19).scale(1.1, 0.8, 1).at(x, 1.16, 0).paint("moonWhite")
    m.box(0.05, 0.4, 0.05).tilt(z=20).at(0.4, 1.22, 0.1).paint("choirPale")
    m.box(0.13, 0.17, 0.06).tilt(z=20).at(0.25, 1.6, 0.1).paint("choirPale")
    arm(m, -1, "rockLight", "stormSlateLight", width=0.62, forward=10, bend=60)
    arm(m, 1, "rockLight", "stormSlateLight", width=0.62, forward=6, bend=12)


@head_of("sir-tancred")
def sir_tancred_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.07)
    # A helmet with its visor up, a moustache out of it on both sides, and what is left of a plume.
    m.box(0.52, 0.2, 0.5).at(0, 0.36, -0.02).paint("rockLight")
    m.box(0.52, 0.42, 0.24).at(0, 0.02, -0.16).paint("rockLight")
    for x in (-0.25, 0.25):
        m.box(0.06, 0.38, 0.4).at(x, 0, -0.02).paint("rockLight")
    m.box(0.46, 0.08, 0.34).tilt(x=-24).at(0, 0.5, 0.16).paint("moonWhite")
    m.box(0.36, 0.07, 0.07).at(0, 0.13, FRONT + 0.02).paint("hairGrey")
    for x in (-0.2, 0.2):
        m.box(0.08, 0.13, 0.06).at(x, 0.14, FRONT + 0.02).paint("hairGrey")
    m.box(0.06, 0.34, 0.12).tilt(x=20).at(0, 0.54, -0.18).paint("parasolRed")


@townsperson("dorrit-hasp")
def dorrit_hasp(m, v):
    """Dorrit Hasp: small and square, a leather apron with wooden pegs in it, wooden shoes, and a mallet of pear wood."""
    legs(m, "clothTeal", "woodPale", leg=0.2)
    m.box(0.5, 0.12, 0.5).at(0, 0, 0.05).paint("woodPale")
    body(m, "canvas", width=0.52, depth=0.34, belt="bootLeatherDark")
    m.box(0.56, 0.42, 0.42).at(0, 0.26, 0).paint("clothTeal")
    m.box(0.42, 0.7, 0.04).at(0, 0.3, 0.22).paint("bootLeather")
    for i in range(4):
        m.box(0.05, 0.16, 0.04).at(-0.13 + i * 0.09, 0.84, 0.25).paint("woodPale")
    arm(m, -1, "canvas", "skinLight", width=0.52, forward=16, bend=34)
    hand = arm(m, 1, "canvas", "skinLight", width=0.52, forward=26, bend=40)
    with hand:
        m.box(0.06, 0.4, 0.06).at(0, -0.6, 0.05).paint("woodPale")
        m.box(0.2, 0.16, 0.34).at(0, -0.72, 0.05).paint("plankDark")


@head_of("dorrit-hasp")
def dorrit_hasp_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.09)
    hair_cap(m, "hairBrown", height=0.14, back=0.32)
    m.ball(0.17).at(0, 0.56, -0.08).paint("hairBrown")
    m.box(0.05, 0.05, 0.5).turn(60).at(0, 0.56, -0.08).paint("woodPale")
    m.box(0.12, 0.03, 0.03).at(0, 0.1, FRONT).paint("skinTan")
    for x in (-0.2, 0.2):
        m.ball(0.05).at(x * 1.25, 0.12, 0.02).paint("boneOld")
