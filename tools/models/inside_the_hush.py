"""
Within the Hush on Highlorn (task 5.139): the cave behind the water. Walls of pale rock with ice in
their seams, a round pool, the first keeper in stone at its far end, a stone with the names, and
strings of small bells that nobody touches.

The outline is in packages/content/src/insides/theHush.json, and what stands where in theHush.ts.
"""

import math

from inside_caves import rock, slabs
from insides import Room
from kit import model

GROUP = "inside-the-hush"


def hush(name, variants=1, sits="ground"):
    return model("hush-" + name, GROUP, variants=variants, sits=sits)


ROOM = Room("theHush.json", "the-hush", GROUP)
ROOM.floor(slabs(("ruinTop", "rockLight", "ruinStone", "stormSlateTop"), count=64, low=0.6, high=1.3), stub="ruinStone", under="belowRock", rim="ruinTop", deep=0.8)
ROOM.walls(rock("stormSlateLight", "stormSlateTop", "stormSlate", seam="iceBlue"))


def small_bell(m, x, y, z, r=0.1, long=0.4):
    m.box(0.02, long, 0.02).at(x, y, z).paint("rope")
    m.lathe([(0.02, 0.02), (r * 0.6, 0), (r * 0.7, -r), (r, -r * 1.7), (r, -r * 1.9)], 7).at(x, y, z).paint("bellBronze")
    m.lathe([(r * 1.06, -r * 1.95), (r * 1.06, -r * 1.65)], 7).at(x, y, z).paint("bellGold")


@hush("keeper")
def keeper(m, v):
    """The first keeper, twice as tall as a person, cut from the rock: a cloak, bowed head, and a bell in both hands."""
    m.box(2.0, 0.4, 1.5).paint("ruinStone")
    m.box(1.7, 0.25, 1.25).at(0, 0.4, 0).paint("ruinTop")
    m.lathe([(0.72, 0), (0.64, 0.9), (0.5, 1.9), (0.42, 2.4), (0.2, 2.62)], 9).at(0, 0.65, 0).paint("ruinStone")
    for a in (-50, -15, 20, 55):
        r = math.radians(a)
        m.box(0.09, 1.8, 0.09).at(math.sin(r) * 0.62, 0.68, math.cos(r) * 0.62).tilt(x=-7).paint("ruinTop")
    m.ball(0.33).at(0, 2.96, 0.24).paint("rockLight")
    m.box(0.12, 0.2, 0.12).at(0, 3.14, 0.55).tilt(x=20).paint("rockLight")
    m.lathe([(0.44, 0), (0.42, 0.4), (0.28, 0.68), (0, 0.78)], 8).tilt(x=14).at(0, 2.95, -0.1).paint("ruinStone")
    for s in (-1, 1):
        m.box(0.24, 0.24, 0.8).at(s * 0.36, 2.0, 0.5).turn(-s * 22).paint("ruinTop")
    m.lathe([(0.03, 0.5), (0.15, 0.46), (0.19, 0.24), (0.29, 0.06), (0.29, 0)], 9).at(0, 1.62, 0.92).paint("bellBronze")
    m.lathe([(0.31, 0), (0.31, 0.07)], 9).at(0, 1.62, 0.92).paint("bellGold")
    m.box(0.5, 0.1, 0.4).at(0.06, 3.68, -0.08).paint("snow")
    m.stands(2.0, 1.5)


@hush("names")
def names(m, v):
    """A tall flat stone with two rows of names cut into it."""
    m.box(2.2, 0.3, 0.8).paint("ruinStone")
    m.loft([[(-0.95, 0.3, -0.18), (0.95, 0.3, -0.18), (0.95, 0.3, 0.18), (-0.95, 0.3, 0.18)], [(-0.86, 2.2, -0.14), (0.9, 2.45, -0.14), (0.9, 2.45, 0.14), (-0.86, 2.2, 0.14)]]).paint("stormSlateDark")
    for side in (-1, 1):
        for i in range(8 if side < 0 else 7):
            wide = 0.44 + 0.13 * ((i * 5 + side) % 3)
            m.box(wide, 0.07, 0.05).at(side * 0.42, 1.95 - i * 0.2, 0.165).paint("ivoryCool" if i < 6 else "bellGold")
    m.box(0.05, 1.7, 0.05).at(0, 0.45, 0.165).paint("ivoryCool")
    for x in (-0.6, 0.1, 0.7):
        m.cylinder(0.08, 0.16, 6).at(x, 0.3, 0.3).paint("pillowWhite")
    m.stands(2.2, 0.8)


@hush("bells", 2)
def bells(m, v):
    """A frame of driftwood with small bells on strings, one for everybody who kept a bell."""
    wide = (2.0, 2.6)[v]
    for s in (-1, 1):
        m.cylinder(0.09, 2.5, 6).at(s * wide / 2, 0, 0).tilt(z=s * 3).paint("boneOldShade")
        m.ball(0.2).at(s * wide / 2, -0.05, 0).paint("ruinStone")
    m.cylinder(0.08, wide + 0.5, 6).tilt(z=90).at(wide / 2 + 0.25, 2.42, 0).paint("boneOld")
    count = (6, 8)[v]
    for i in range(count):
        x = -wide / 2 + (i + 0.5) * wide / count
        long = 0.3 + 0.24 * ((i * 3 + v) % 4)
        small_bell(m, x, 2.42 - long, 0.0, 0.09 + 0.025 * ((i + v) % 3), long)
    m.stands(wide, 0.5)


@hush("bench")
def bench(m, v):
    """A bench of one slab on two stones, with a folded blanket."""
    for x in (-0.7, 0.7):
        m.box(0.4, 0.42, 0.55).at(x, 0, 0).paint("ruinStone")
    m.box(2.1, 0.16, 0.7).at(0, 0.42, 0).paint("ruinTop")
    for i, colour in enumerate(("rustStone", "coatWoolLight", "rustStone")):
        m.box(0.5, 0.06, 0.44).at(-0.6, 0.58 + i * 0.06, 0).paint(colour)
    m.stands(2.1, 0.7)


@hush("lamp")
def lamp(m, v):
    """A stone lantern as those on the mountain, without the snow."""
    m.box(0.46, 0.16, 0.46).paint("ruinStone")
    m.cylinder(0.13, 0.6, 6).at(0, 0.16, 0).paint("ruinTop")
    m.box(0.44, 0.1, 0.44).at(0, 0.76, 0).paint("ruinStone")
    m.box(0.26, 0.28, 0.26).at(0, 0.86, 0).paint("lantern").use("lamp")
    for x in (-0.16, 0.16):
        for z in (-0.16, 0.16):
            m.box(0.07, 0.28, 0.07).at(x, 0.86, z).paint("ruinTop")
    m.pyramid(0.7, 0.26, 0.7).at(0, 1.14, 0).paint("ruinStone")
    m.light(0, 1.0, 0)
    m.stands(0.46, 0.46)
