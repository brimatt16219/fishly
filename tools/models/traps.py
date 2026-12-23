"""
Traps, buoys and nets (task 3.11): what lies in the water and fills by itself,
and what hangs from the stern of a boat. Each trap is `trap-<id>` and each net
`net-<id>`, with the ids in packages/content/src/traps.ts; a test fails if one
there has no model.

A trap in the water is only its buoy: `trap-buoy` has two versions for each
trap, in the order of the game data. In the first the flag droops; in the
second, for a trap with fish in it, it stands up. A net's origin is the middle
of the top edge of a boat's stern, and it hangs over the back of it, to -z.
"""

import math

from kit import model


def trap(name):
    return model("trap-" + name, "traps")


def net(name):
    return model("net-" + name, "traps", sits="joint")


@trap("wicker-pot")
def wicker_pot(m, v):
    # Woven round: bands of two straws, and a neck that lets fish in one way.
    bands = [(0.3, 0), (0.4, 0.12), (0.43, 0.26), (0.4, 0.4), (0.3, 0.52), (0.19, 0.6)]
    for i in range(len(bands) - 1):
        (r0, y0), (r1, y1) = bands[i], bands[i + 1]
        m.lathe([(r0, y0), (r1, y1)], 10).paint("woodPale" if i % 2 else "crate")
    for i in range(5):
        angle = math.tau * i / 5
        m.box(0.05, 0.42, 0.05).at(0.41 * math.sin(angle), 0.06, 0.41 * math.cos(angle)).paint(
            "crateDark"
        )
    m.lathe([(0.19, 0.6), (0.24, 0.7)], 10).paint("crateDark")
    m.cylinder(0.17, 0.02, 10).at(0, 0.69, 0).paint("eye")
    m.box(0.05, 0.24, 0.05).tilt(z=-35).at(0.24, 0.66, 0).paint("rope")
    m.box(0.05, 0.24, 0.05).tilt(z=35).at(-0.24, 0.66, 0).paint("rope")
    m.box(0.3, 0.05, 0.05).at(0, 0.86, 0).paint("rope")


@trap("slatted-pot")
def slatted_pot(m, v):
    # Half a barrel on its flat side, slat by slat, with copper nails.
    m.box(1.0, 0.07, 0.66).paint("plankDark")
    m.loft(
        [
            [(x, 0.07 + 0.36 * math.sin(a), 0.27 * math.cos(a)) for a in (0, 0.8, 1.57, 2.34, 3.14)]
            for x in (-0.44, 0.44)
        ]
    ).paint("eye")
    for i in range(7):
        a = math.pi * i / 6
        m.box(0.98, 0.05, 0.1).tilt(x=90 - math.degrees(a)).at(
            0, 0.07 + 0.38 * math.sin(a), 0.3 * math.cos(a)
        ).paint("plank" if i % 2 else "crate")
    for x in (-0.46, 0, 0.46):
        for i in range(5):
            a = math.pi * i / 4
            m.box(0.07, 0.07, 0.16).tilt(x=90 - math.degrees(a)).at(
                x, 0.06 + 0.41 * math.sin(a), 0.33 * math.cos(a)
            ).paint("bronze" if x else "plankDark")
    # The door that shuts by itself.
    m.box(0.3, 0.26, 0.05).at(0.22, 0.1, 0.33).paint("woodPale")
    m.box(0.07, 0.06, 0.07).at(0.14, 0.2, 0.36).paint("bronze")


@trap("reed-cage")
def reed_cage(m, v):
    # Pale reeds tied in bundles round a paper lamp, taller than it is wide.
    m.cylinder(0.36, 0.07, 8).paint("fenWood")
    for i in range(9):
        angle = math.tau * i / 9
        m.cylinder(0.035, 0.95, 5, top=0.045).at(
            0.3 * math.sin(angle), 0.05, 0.3 * math.cos(angle)
        ).paint("reedStem" if i % 2 else "fenMossSun")
        m.pyramid(0.09, 0.16, 0.09).at(0.3 * math.sin(angle), 0.98, 0.3 * math.cos(angle)).paint(
            "thatch"
        )
    for y in (0.28, 0.76):
        m.lathe([(0.34, y), (0.37, y + 0.03), (0.34, y + 0.07)], 9).paint("rope")
    m.lathe([(0.08, 0.36), (0.15, 0.46), (0.15, 0.58), (0.08, 0.68)], 8).paint("lantern").use("lamp")
    m.light(0, 0.52, 0)


@trap("ironbound-cage")
def ironbound_cage(m, v):
    # Oak bars in an iron frame. Nothing in it argues.
    m.box(0.82, 0.08, 0.82).paint("iron")
    m.box(0.82, 0.08, 0.82).at(0, 0.62, 0).paint("iron")
    m.box(0.66, 0.54, 0.66).at(0, 0.08, 0).paint("eye")
    for x in (-0.37, 0.37):
        for z in (-0.37, 0.37):
            m.box(0.12, 0.7, 0.12).at(x, 0, z).paint("rockDark")
    for i in (-0.2, 0, 0.2):
        for z in (-0.35, 0.35):
            m.box(0.07, 0.56, 0.05).at(i, 0.07, z).paint("plank")
            m.box(0.05, 0.56, 0.07).at(z, 0.07, i).paint("plank")
    m.lathe([(0.12, 0), (0.17, 0.05), (0.12, 0.1)], 8).tilt(x=90).at(0, 0.84, -0.05).paint("fishSilver")
    m.ball(0.06).at(0, 0.3, 0.38).paint("sunGold")


# Which trap a buoy is over shows on its flag and its band, in the order of the game data.
FLAGS = ("canvasRed", "clothMustard", "reedGlow", "clothPurple")


@model("trap-buoy", "traps", variants=8, sits="water")
def trap_buoy(m, v):
    color, full = FLAGS[v // 2], v % 2 == 1
    m.lathe([(0.1, -0.2), (0.24, -0.06), (0.25, 0.06), (0.14, 0.2)], 8).paint("paintWhite")
    m.lathe([(0.255, -0.02), (0.265, 0.03), (0.24, 0.09)], 8).paint(color)
    m.cylinder(0.03, 0.62 if full else 0.46, 5).at(0, 0.18, 0).paint("post")
    if full:
        m.box(0.3, 0.2, 0.05).at(0.16, 0.56, 0).paint(color)
        m.box(0.12, 0.08, 0.06).at(0.13, 0.62, 0).paint("paintWhite")
    else:
        # It hangs down the stick, and waits.
        m.box(0.1, 0.24, 0.05).at(0.06, 0.36, 0).paint(color)


@net("hand-net")
def hand_net(m, v):
    # Sailcloth and twine, folded over the rail.
    m.box(0.9, 0.08, 0.14).at(0, -0.02, -0.02).paint("post")
    for i in range(4):
        x = -0.33 + i * 0.22
        m.box(0.2, 0.42 + 0.06 * (i % 2), 0.08).tilt(x=4).at(x, -0.46 - 0.05 * (i % 2), -0.1).paint(
            "canvas" if i % 2 else "net"
        )
    for x in (-0.4, 0, 0.4):
        m.ball(0.06).at(x, -0.5, -0.12).paint("iron")


@net("drift-net")
def drift_net(m, v):
    # Twice as wide, with cork floats along its head.
    m.box(1.5, 0.08, 0.14).at(0, -0.02, -0.02).paint("post")
    for i in range(7):
        x = -0.6 + i * 0.2
        m.box(0.19, 0.5 + 0.07 * (i % 2), 0.09).tilt(x=5).at(x, -0.54 - 0.06 * (i % 2), -0.12).paint(
            "canvasBlue" if i % 3 == 1 else "net"
        )
    for i in range(5):
        m.ball(0.085).at(-0.6 + i * 0.3, 0.02, -0.12).paint("woodPale")
    for x in (-0.6, -0.2, 0.2, 0.6):
        m.ball(0.06).at(x, -0.62, -0.14).paint("bronze")


@net("great-net")
def great_net(m, v):
    # Two people should carry it: a beam as wide as a stern, and copper rings.
    m.cylinder(0.08, 2.0, 6).tilt(z=90).at(1.0, 0.04, -0.06).paint("trunk")
    for x in (-0.94, 0.94):
        m.box(0.14, 0.24, 0.2).at(x, -0.06, -0.06).paint("iron")
    for i in range(9):
        x = -0.8 + i * 0.2
        m.box(0.2, 0.62 + 0.08 * (i % 2), 0.1).tilt(x=6).at(x, -0.64 - 0.07 * (i % 2), -0.16).paint(
            ("net", "clothTeal", "net", "canvas")[i % 4]
        )
    for i in range(6):
        m.lathe([(0.06, 0), (0.09, 0.03), (0.06, 0.06)], 6).tilt(x=90).at(
            -0.75 + i * 0.3, -0.02, -0.2
        ).paint("bronze")
    for x in (-0.7, -0.25, 0.25, 0.7):
        m.ball(0.09).at(x, -0.78, -0.16).paint("rockDark")


@model("net-towed", "traps", variants=3, sits="water")
def net_towed(m, v):
    # A net in the water, a version for each in the order of the game data. Its origin is
    # the middle of the stern at the water: two lines run back to a half ring of floats.
    wide = 1.5 + v * 0.35
    middle = -2.6
    floats = 9 + v * 2
    for i in range(floats):
        angle = math.pi * i / (floats - 1)
        x, z = wide * math.cos(angle), middle - wide * math.sin(angle)
        m.ball(0.17).at(x, -0.12, z).paint("paintRed" if i % 3 == 0 else "woodPale")
        if i:
            back = math.pi * (i - 0.5) / (floats - 1)
            m.box(0.07, 0.05, wide * math.pi / floats).turn(math.degrees(back)).at(
                wide * math.cos(back), 0.0, middle - wide * math.sin(back)
            ).paint("rope")
    for side in (-1, 1):
        x0, x1 = side * 0.35, side * wide
        long = math.hypot(x1 - x0, middle)
        m.box(0.07, 0.05, long).turn(math.degrees(math.atan2(x1 - x0, middle))).at(
            (x0 + x1) / 2, 0.02, middle / 2
        ).paint("rope")
    # The net itself, sunk far enough that no foam gathers on it.
    ring = [
        (wide * 0.86 * math.cos(math.pi * i / 10), middle - wide * 0.86 * math.sin(math.pi * i / 10))
        for i in range(11)
    ]
    m.loft([[(x, y, z) for x, z in ring] for y in (-0.8, -0.7)]).paint("net")
