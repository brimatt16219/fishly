"""
What there is to do and to have at Emberjaw Caldera (task 4.10): Ysolt's rods
and bobbers, made as those in rods.py and bobbers.py are, an ornament for the
aquarium, what the quests of the place use, and the small tells of what is
hidden there.
"""

import math

from aquarium import decor
from bobbers import bobber
from emberjaw import ember
from kit import model
from rods import BUTT, TIP, grip, length, reel, ring_on, rod, shaft

# ------------------------------------------------------------------ the rods


@rod("toothpick-rod")
def toothpick(m, v):
    """A splinter of ironwood as thick as a wrist, chewed at one end, and flat grips where he held it."""
    colors = ["woodPale", "ivoryWarm", "woodPale", "ivoryWarm", "ivoryLight", "ivoryLight"]
    shaft(m, 0.088, 0.05, colors, pieces=6, sides=4)
    # Two bands of twine, for whoever is not his size.
    for z in (0.5, 0.98):
        ring_on(m, z, "canvasRed", 0.094 - z * 0.012, 0.09)
        ring_on(m, z + 0.09, "rope", 0.092 - z * 0.012, 0.05)
    grip(m, "door", 0.078)
    # The end he chewed: splinters, all ways.
    for i, (x, y, long) in enumerate(((0.0, 0.1, 0.2), (-0.09, 0.02, 0.16), (0.09, 0.0, 0.22), (0.03, -0.09, 0.17))):
        length(m, 0.045, 0.02, BUTT, BUTT - long, "ivoryWarm" if i % 2 else "woodPale", 4, x * 0.4, y * 0.4, x, y)
    # A bit of last century's spinach.
    m.box(0.05, 0.16, 0.05).tilt(z=24).at(0.05, -0.16, 1.5).paint("fenMossSun")
    reel(m, "iron", "ivoryLight", 0.125, 0.22, -0.16)


@rod("quickmatch-rod")
def quickmatch(m, v):
    """A red squib of a rod with its fuse run out along it, and the spark already at the tip."""
    shaft(m, 0.05, 0.041, ["canvasRed", "roofDark", "canvasRed", "canvasRed", "roofDark", "eye"], pieces=6)
    # The fuse, wound round and round and standing off the wood.
    turns = 13
    for i in range(turns):
        a, b = i * 1.75, (i + 1) * 1.75
        z0, z1 = 0.36 + i * 0.105, 0.36 + (i + 1) * 0.105
        length(
            m, 0.024, 0.024, z0, z1, "canvas", 4,
            0.068 * math.cos(a), 0.068 * math.sin(a), 0.068 * math.cos(b), 0.068 * math.sin(b),
        )
    m.ball(0.075, 1).at(0, -0.075, TIP - 0.08).paint("coralYellow").use("flame")
    for turn in range(4):
        with m.group() as ray:
            m.pyramid(0.05, 0.17, 0.05).at(0, 0.05, 0).paint("sparkWhite" if turn % 2 else "coralOrange").use("flame")
        ray.tilt(z=turn * 90 + 45).at(0, 0, TIP - 0.08)
    grip(m, "eye", 0.055)
    ring_on(m, 0.15, "brass", 0.066, 0.05)
    ring_on(m, 0.28, "coralYellow", 0.062, 0.05)
    # A matchbox, where another rod has a weight.
    m.box(0.16, 0.07, 0.12).at(0, -0.07, BUTT + 0.02).paint("canvasBlue")
    m.box(0.17, 0.03, 0.05).at(0, -0.045, BUTT + 0.02).paint("canvasRed")
    reel(m, "brass", "canvasRed", 0.085, 0.2, -0.11)


@rod("longstraw-rod")
def longstraw(m, v):
    """One straw out of a very large stack, a sheaf of the shorter ones round the hand, and a green clover."""
    shaft(m, 0.052, 0.042, ["hairBlond", "sunGold", "hairBlond", "wallYellow"], pieces=8, sides=5)
    for z in (0.62, 1.02, 1.42):
        ring_on(m, z, "crate", 0.06, 0.045)
    # The short ones, bound with a blue ribbon.
    for i in range(7):
        a = i / 7 * math.tau
        x, y = math.cos(a), math.sin(a)
        far = (0.3, 0.42, 0.34, 0.5, 0.36, 0.44, 0.3)[i]
        length(m, 0.03, 0.026, BUTT - 0.1 - far * 0.2, 0.12 + far, "sunGold" if i % 2 else "hairBlond", 4,
               x * 0.11, y * 0.11, x * 0.1, y * 0.1)
    ring_on(m, 0.02, "canvasBlue", 0.125, 0.09)
    for side in (-1, 1):
        m.box(0.2, 0.09, 0.05).tilt(z=side * 24).at(side * 0.15, 0.06, 0.02).paint("canvasBlue")
    # Four leaves near the end: it has always had them.
    for turn in range(4):
        with m.group() as leaf:
            m.box(0.1, 0.12, 0.05).at(0, 0.03, 0).paint("palmLeaf" if turn % 2 else "leavesLight").use("glow")
        leaf.tilt(z=turn * 90 + 45).at(0, 0, 1.66)
    m.ball(0.04).at(0, -0.04, 1.66).paint("sunGold")
    reel(m, "crate", "hairBlond", 0.09, 0.24, -0.17)


@rod("cradlerail-rod")
def cradlerail(m, v):
    """A turned rail of brass and dark iron, with a moon, a star and a bell hung from it as over any cradle."""
    shaft(m, 0.058, 0.046, ["clothNavy", "clothNavy", "iron"], pieces=6)
    for z, wide in ((0.34, 0.09), (0.44, 0.075), (0.92, 0.082), (1.5, 0.074)):
        m.lathe([(0.05, 0), (wide, 0.045), (0.05, 0.09)], 6).tilt(x=90).at(0, 0, z).paint("brass")
    grip(m, "canvasBlue", 0.064)
    m.lathe([(0.03, 0), (0.1, 0.06), (0.085, 0.13), (0.02, 0.18)], 8).tilt(x=-90).at(0, 0, BUTT).paint("brass")
    # What hangs over a cradle.
    for z, drop in ((0.68, 0.34), (1.14, 0.2), (1.66, 0.14)):
        m.box(0.022, drop, 0.022).at(0, -drop, z).paint("canvas")
    for i in range(5):
        a0, a1 = math.radians(-100 + i * 40), math.radians(-60 + i * 40)
        r = lambda k: 0.028 + 0.03 * math.sin(k / 5 * math.pi)
        length(m, r(i), r(i + 1), 0.68 + 0.1 * math.sin(a0), 0.68 + 0.1 * math.sin(a1), "moonWhite", 4,
               0.0, -0.27 - 0.1 * math.cos(a0), 0.0, -0.27 - 0.1 * math.cos(a1)).use("flame")
    for turn in range(5):
        with m.group() as point:
            m.pyramid(0.07, 0.13, 0.06).at(0, 0.02, 0).paint("sunGold").use("flame")
        point.tilt(x=turn * 72).at(0, -0.3, 1.14)
    m.lathe([(0.085, 0), (0.07, 0.03), (0.045, 0.1), (0.02, 0.13)], 7).at(0, -0.27, 1.66).paint("brass")
    m.ball(0.026).at(0, -0.31, 1.66).paint("canvasRed")
    reel(m, "brass", "clothNavy", 0.115, 0.2, -0.14)


@rod("hundredheat-rod")
def hundredheat(m, v):
    """
    Steel that shows how it was cooled: white heat at the hand, then straw, plum
    and blue to the tip, twisted all the way along, with a ring for every tenth fire.
    """
    colors = ["coralYellow", "coralOrange", "coralMagenta", "clothPurple", "paintBlue", "canvasBlue", "ice"]
    pieces = 10
    for i in range(pieces):
        a, b = i / pieces, (i + 1) / pieces
        z0, z1 = 0.12 + (TIP - 0.12) * a, 0.12 + (TIP - 0.12) * b
        r0, r1 = 0.068 - 0.02 * a, 0.068 - 0.02 * b
        color = colors[min(len(colors) - 1, int(a * len(colors)))]
        # Two strands twisted together, so that its edge runs in and out.
        for strand in (0, 1):
            t0, t1 = i * 1.2 + strand * math.pi, (i + 1) * 1.2 + strand * math.pi
            part = length(m, r0 * 0.82, r1 * 0.82, z0, z1, color, 4,
                          0.03 * math.cos(t0), 0.03 * math.sin(t0), 0.03 * math.cos(t1), 0.03 * math.sin(t1))
            if a < 0.3 or a > 0.86:
                part.use("flame")
    # A guard like a hilt's, with the first fire still in it.
    m.box(0.36, 0.07, 0.07).at(0, -0.035, 0.13).paint("iron")
    for side in (-1, 1):
        m.pyramid(0.09, 0.15, 0.09).tilt(z=-side * 62, x=20).at(side * 0.17, 0.0, 0.13).paint("iron")
        m.ball(0.035).at(side * 0.12, 0.02, 0.17).paint("coralOrange").use("flame")
    grip(m, "eye", 0.062)
    for z in (-0.18, -0.06):
        ring_on(m, z, "brass", 0.072, 0.035)
    # A drop of the sea it was put in, that never boiled off.
    m.ball(0.08, 1).at(0, -0.08, BUTT - 0.06).paint("sparkAqua").use("flame")
    for z in (0.62, 1.06, 1.46):
        ring_on(m, z, "sparkWhite", 0.078, 0.035)
    # Two wisps of steam at the end that is still hissing.
    for y, z, r in ((0.12, 1.62, 0.05), (0.21, 1.52, 0.065), (0.16, 1.78, 0.04)):
        m.ball(r, 1).at(0, y - r, z).paint("ice").use("leaves")
    reel(m, "iron", "coralOrange", 0.13, 0.24, -0.16)


# ------------------------------------------------------------------ the bobbers


@model("bobber-buttered-toast", "bobbers", variants=2, sits="water")
def buttered_toast(m, v):
    """A slice on its crust in the water. From a bite on there is a bite out of it."""
    def slice_of(share, z0, z1, colour):
        points = [(-0.2, -0.16), (0.2, -0.16), (0.2, 0.1), (0.25, 0.2), (0.2, 0.29), (0.07, 0.3),
                  (-0.07, 0.3), (-0.2, 0.29), (-0.25, 0.2), (-0.2, 0.1)]
        if v == 1:
            points[4], points[5] = (0.13, 0.17), (0.03, 0.25)
            points[3] = (0.2, 0.13)
        ring = lambda z: [(x * share, 0.07 + (y - 0.07) * share, z) for x, y in points]
        m.loft([ring(z0), ring(z1)]).paint(colour)

    with m.group() as toast:
        slice_of(1.0, -0.055, 0.055, "crateDark")
        slice_of(0.82, -0.07, 0.07, "wallYellow")
        m.box(0.15, 0.12, 0.05).tilt(z=14).at(-0.04, 0.05, 0.075).paint("coralYellow")
        m.box(0.06, 0.1, 0.04).at(-0.02, -0.03, 0.075).paint("coralYellow")
    toast.tilt(x=-16 if v == 0 else 6, z=6)


@model("bobber-pot-belly", "bobbers", variants=2, sits="water")
def pot_belly(m, v):
    """A black stove for a doll, with its door shut. From a bite on the door is open and it roars."""
    for x, z in ((-0.12, -0.1), (0.12, -0.1), (-0.12, 0.1), (0.12, 0.1)):
        m.box(0.06, 0.14, 0.06).at(x, -0.16, z).paint("brass")
    m.lathe([(0.14, -0.05), (0.22, 0.04), (0.23, 0.13), (0.15, 0.24), (0.17, 0.27), (0.1, 0.29)], 9).paint("iron")
    m.lathe([(0.24, 0.07), (0.25, 0.09), (0.24, 0.11)], 9).paint("brass")
    m.cylinder(0.055, 0.24, 6).at(0, 0.28, -0.04).paint("iron")
    m.cylinder(0.08, 0.04, 6).at(0, 0.5, -0.04).paint("brass")
    if v == 0:
        m.box(0.17, 0.13, 0.06).at(0, 0.02, 0.2).paint("eye")
        for x in (-0.04, 0.04):
            m.box(0.03, 0.08, 0.03).at(x, 0.04, 0.23).paint("coralOrange").use("flame")
    else:
        m.box(0.18, 0.15, 0.06).at(0, 0.01, 0.2).paint("coralYellow").use("flame")
        m.box(0.09, 0.09, 0.04).at(0, 0.03, 0.225).paint("sparkWhite").use("flame")
        m.box(0.03, 0.15, 0.16).at(0.13, 0.01, 0.29).paint("eye")
        for x, y, r in ((0.02, 0.6, 0.05), (-0.04, 0.7, 0.065), (0.04, 0.82, 0.055)):
            m.ball(r, 1).at(x, y - r, -0.04).paint("rockLight")


@model("bobber-hearth-cat", "bobbers", variants=2, sits="water")
def hearth_cat(m, v):
    """A ginger cat curled on a cushion. From a bite on it is up, with its back in an arch."""
    m.lathe([(0.2, -0.12), (0.28, -0.05), (0.26, 0.03), (0.18, 0.05)], 10).paint("canvasRed")
    m.lathe([(0.285, -0.055), (0.295, -0.035), (0.28, -0.015)], 10).paint("sunGold")
    if v == 0:
        m.ball(0.17, 2).scale(1.25, 0.72, 1.0).at(0, 0.02, -0.02).paint("coralOrange")
        for x in (-0.09, 0.0, 0.09):
            m.box(0.035, 0.05, 0.2).at(x, 0.21, -0.05).paint("hairGinger")
        m.ball(0.1, 2).scale(1.1, 0.85, 0.9).at(0.13, 0.05, 0.12).paint("coralOrange")
        for x in (0.07, 0.19):
            m.pyramid(0.06, 0.08, 0.05).at(x, 0.19, 0.11).paint("hairGinger")
        for x in (0.09, 0.17):
            m.box(0.045, 0.02, 0.03).at(x, 0.13, 0.2).paint("eye")
        m.box(0.28, 0.07, 0.08).turn(18).at(-0.08, 0.04, 0.17).paint("hairGinger")
        m.box(0.07, 0.07, 0.08).at(-0.2, 0.04, 0.13).paint("ivoryLight")
    else:
        for x, z in ((-0.13, -0.02), (-0.13, 0.08), (0.13, -0.02), (0.13, 0.08)):
            m.box(0.055, 0.2, 0.055).at(x, 0.03, z).paint("coralOrange")
        m.ball(0.14, 2).scale(1.35, 1.05, 0.8).at(0, 0.15, 0.03).paint("coralOrange")
        for x in (-0.08, 0.0, 0.08):
            m.box(0.035, 0.05, 0.15).at(x, 0.4 - abs(x) * 0.6, 0.03).paint("hairGinger")
        m.ball(0.1, 2).at(0.2, 0.26, 0.08).paint("coralOrange")
        for x in (0.14, 0.26):
            m.pyramid(0.06, 0.1, 0.05).at(x, 0.43, 0.07).paint("hairGinger")
        for x in (0.16, 0.24):
            m.box(0.045, 0.06, 0.03).at(x, 0.34, 0.17).paint("coralYellow").use("flame")
        m.box(0.07, 0.34, 0.07).tilt(z=14).at(-0.19, 0.27, 0.0).paint("hairGinger")
        m.box(0.08, 0.08, 0.08).at(-0.27, 0.57, 0.0).paint("ivoryLight")


@model("bobber-pocket-volcano", "bobbers", variants=2, sits="water")
def pocket_volcano(m, v):
    """An island of its own with a palm on it, quite dormant. From a bite on it is not."""
    m.lathe([(0.24, -0.12), (0.34, -0.03), (0.32, 0.03)], 10).paint("sand")
    m.lathe([(0.27, 0.0), (0.2, 0.14), (0.13, 0.3), (0.1, 0.32)], 9).paint("iron")
    m.cylinder(0.085, 0.02, 8).at(0, 0.31, 0).paint("coralOrange").use("flame")
    for a, long in ((20, 0.2), (150, 0.13), (265, 0.17)):
        with m.group() as run:
            m.box(0.055, long, 0.04).tilt(x=-24).at(0, 0.31 - long, 0.15).paint("coralOrange").use("flame")
        run.turn(a)
    m.box(0.035, 0.15, 0.035).tilt(z=-14).at(0.27, 0.0, 0.1).paint("plank")
    for turn in range(4):
        m.box(0.14, 0.025, 0.05).turn(turn * 90 + 20).at(0.31, 0.15, 0.1).paint("palmLeaf")
    if v == 1:
        m.lathe([(0.06, 0.3), (0.1, 0.42), (0.05, 0.56), (0.0, 0.64)], 7).paint("coralYellow").use("flame")
        m.lathe([(0.035, 0.34), (0.05, 0.42), (0.0, 0.54)], 6).at(0, 0, 0.04).paint("sparkWhite").use("flame")
        for x, y, z in ((0.17, 0.5, 0.03), (-0.16, 0.58, 0.02), (0.08, 0.7, -0.05), (-0.07, 0.44, 0.13)):
            m.box(0.07, 0.07, 0.07).tilt(z=40).at(x, y, z).paint("coralOrange").use("flame")
        for x, y, r in ((0.02, 0.72, 0.09), (-0.09, 0.8, 0.08), (0.11, 0.84, 0.07)):
            m.ball(r, 1).at(x, y, -0.04).paint("rockDark")


@model("bobber-counted-sheep", "bobbers", variants=2, sits="water")
def counted_sheep(m, v):
    """One of the ninety-nine, on its own bit of meadow, before a gate. From a bite on it is over it."""
    m.lathe([(0.2, -0.12), (0.31, -0.04), (0.29, 0.03)], 10).paint("grass")
    for x in (-0.12, 0.12):
        m.box(0.045, 0.2, 0.045).at(x, 0.02, 0.17).paint("paintWhite")
    for y in (0.07, 0.15):
        m.box(0.29, 0.035, 0.03).at(0, y, 0.17).paint("paintWhite")
    with m.group() as sheep:
        for x, y, z, r in ((0, 0.1, 0, 0.13), (-0.09, 0.12, 0, 0.1), (0.08, 0.13, 0.01, 0.1), (0, 0.2, 0, 0.09)):
            m.ball(r, 1).at(x, y - r * 0.4, z).paint("sparkWhite" if r > 0.1 else "ivoryLight")
        m.box(0.12, 0.13, 0.12).at(0.19, 0.13, 0.02).paint("eye")
        m.box(0.09, 0.05, 0.13).at(0.17, 0.25, 0.02).paint("sparkWhite")
        m.box(0.05, 0.02, 0.03).at(0.21, 0.2, 0.09).paint("sparkWhite")
        for x in (-0.09, 0.09):
            for z in (-0.05, 0.05):
                m.box(0.035, 0.1, 0.035).at(x, 0.0, z).paint("eye")
    if v == 0:
        sheep.at(-0.03, 0.02, -0.06)
    else:
        sheep.tilt(z=-16).at(-0.02, 0.34, 0.1)
        m.box(0.03, 0.27, 0.03).at(-0.02, 0.03, 0.02).paint("sparkAqua")


@bobber("milk-tooth")
def milk_tooth(m, v):
    """Tam's, with a red thread still round it."""
    m.lathe([(0.12, 0.02), (0.19, 0.1), (0.2, 0.22), (0.15, 0.31), (0.08, 0.29)], 8).paint("ivoryLight")
    for x, z in ((-0.08, 0.05), (0.08, 0.05), (0, -0.09)):
        m.cylinder(0.035, 0.2, 5, top=0.075).at(x, -0.14, z).paint("ivoryWarm")
    m.box(0.05, 0.1, 0.03).at(-0.09, 0.17, 0.17).paint("sparkWhite")
    m.lathe([(0.17, 0.03), (0.185, 0.055), (0.17, 0.08)], 8).paint("canvasRed")
    m.box(0.13, 0.035, 0.035).tilt(z=28).at(0.22, 0.06, 0.03).paint("canvasRed")


@bobber("smoked-tie")
def smoked_tie(m, v):
    """The small one, tied in a bow to a cork."""
    m.lathe([(0.1, -0.14), (0.15, -0.05), (0.14, 0.05)], 8).paint("crate")
    m.box(0.13, 0.12, 0.12).at(0, 0.05, 0).paint("mothCinder")
    for side in (-1, 1):
        with m.group() as wing:
            m.loft([[(0.04, 0.09, -0.04), (0.04, 0.13, -0.04), (0.04, 0.13, 0.04), (0.04, 0.09, 0.04)],
                    [(0.29, 0.0, -0.06), (0.29, 0.23, -0.06), (0.29, 0.23, 0.06), (0.29, 0.0, 0.06)]]).paint("coralOrange")
            for x in (0.13, 0.22):
                m.box(0.045, 0.1 + x * 0.45, 0.135).at(x, 0.115 - (0.05 + x * 0.225), 0).paint("clothTeal")
        wing.turn(0 if side > 0 else 180)
    for x, lean in ((-0.05, -12), (0.06, 14)):
        m.box(0.075, 0.2, 0.04).tilt(z=-lean).at(x, -0.1, 0.13).paint("coralOrange")
        m.box(0.08, 0.05, 0.05).tilt(z=-lean).at(x, -0.06, 0.13).paint("clothTeal")


# ------------------------------------------------------------------ for the aquarium


@decor("four-anvils")
def four_anvils(m, v):
    """The four anvils of the lullaby in small, on a red tongue, each with the colour of its own note."""
    m.lathe([(0.7, 0), (0.74, 0.08), (0.6, 0.15)], 12).scale(1.05, 1, 0.68).paint("kilnBrick")
    m.box(0.08, 0.03, 0.72).at(0, 0.145, 0).paint("roofDark")
    notes = ("canvasBlue", "leavesLight", "coralYellow", "canvasRed")
    for i, (x, z, big) in enumerate(((-0.52, -0.02, 1.15), (-0.2, 0.2, 1.0), (0.18, 0.2, 0.88), (0.5, -0.02, 0.76))):
        with m.group() as anvil:
            m.cylinder(0.12, 0.09, 8).paint(notes[i])
            m.box(0.1, 0.12, 0.09).at(0, 0.08, 0).paint("iron")
            m.box(0.2, 0.09, 0.12).at(0, 0.19, 0).paint("iron")
            m.pyramid(0.09, 0.14, 0.09).tilt(z=-90).at(0.09, 0.235, 0).paint("iron")
            m.box(0.15, 0.025, 0.08).at(-0.01, 0.275, 0).paint(notes[i]).use("flame")
        anvil.scale(big).at(x, 0.12, z)
    # Three teeth behind, one of them missing.
    for x in (-0.42, -0.14, 0.42):
        m.box(0.22, 0.3, 0.14).bevel(0.03).at(x, 0.08, -0.36).paint("ivoryLight")
    m.box(0.09, 0.04, 0.09).at(0.14, 0.12, -0.36).paint("roofDark")


# ------------------------------------------------------------------ for the quests


@ember("giant-penny")
def giant_penny(m, v):
    """A coin as wide as a dinner plate, half out from under the pillow and still warm."""
    with m.group() as coin:
        m.cylinder(0.42, 0.1, 14).paint("sunGold")
        m.cylinder(0.33, 0.12, 14).at(0, 0.0, 0).paint("brass")
        # His head on it, asleep.
        m.cylinder(0.21, 0.04, 10).at(0, 0.11, 0).paint("sunGold")
        m.box(0.09, 0.04, 0.13).at(0, 0.14, 0.05).paint("brass")
        m.box(0.2, 0.03, 0.05).at(0, 0.14, 0.14).paint("eye")
        for x in (-0.12, 0.12):
            m.box(0.11, 0.03, 0.04).at(x, 0.14, -0.03).paint("eye")
    coin.tilt(x=34).at(0, 0.2, 0)
    m.rock(0.14).at(-0.34, -0.03, 0.1).paint("rockDark")


@ember("tooth-soot", sits="wall")
def tooth_soot(m, v):
    """What Posy never gets round to: soot on the face of a tooth, at the height of a brush. It faces +z."""
    for x, y, wide, tall in ((-0.3, 0.75, 0.42, 0.3), (0.1, 0.95, 0.5, 0.36), (0.38, 0.62, 0.3, 0.26), (-0.12, 0.5, 0.34, 0.22)):
        m.ball(0.5, 1).scale(wide, tall, 0.22).at(x, y - tall / 2, 0).paint("eye" if tall > 0.28 else "bogWood")
    m.ball(0.5, 1).scale(0.16, 0.13, 0.26).at(0.04, 1.0, 0.03).paint("fenMossSun")


@ember("tooth-shine", sits="wall")
def tooth_shine(m, v):
    """And once it has been brushed: a gleam, as in any picture of a good tooth."""
    for x, y, size in ((-0.2, 1.05, 0.42), (0.32, 0.72, 0.24)):
        for turn in range(4):
            with m.group() as ray:
                m.pyramid(size * 0.3, size, 0.05).paint("sparkWhite").use("flame")
            ray.tilt(z=turn * 90).at(x, y, 0.02)
        m.box(size * 0.3, size * 0.3, 0.07).at(x, y - size * 0.15, 0.02).paint("sparkWhite").use("flame")


@ember("rag-whale")
def rag_whale(m, v):
    """THE SAME AGAIN: a whale of blue wool under his fingers, patched before it was new, with a plate for a button."""
    with m.group() as whale:
        m.loft([
            [(0.0, 0.62, 1.55)] * 8,
            _round(0.62, 0.52, 1.35, 0.6), _round(0.84, 0.72, 0.85, 0.7), _round(0.9, 0.78, 0.2, 0.74),
            _round(0.74, 0.62, -0.5, 0.7), _round(0.4, 0.34, -1.1, 0.8), _round(0.18, 0.16, -1.5, 1.0),
        ]).paint("canvasBlue")
        m.loft([_round(0.64, 0.34, 1.2, 0.36), _round(0.82, 0.42, 0.5, 0.36), _round(0.66, 0.36, -0.4, 0.4)]).paint("canvas")
        # Its patches, sewn on with white.
        m.box(0.7, 0.1, 0.62).tilt(z=-8).at(0.16, 1.42, 0.1).paint("canvasRed")
        m.box(0.1, 0.5, 0.5).tilt(z=14).at(0.74, 0.7, -0.38).paint("sunGold")
        for k in range(3):
            m.box(0.05, 0.05, 0.16).at(-0.16 + k * 0.3, 1.5, 0.45).paint("canvas")
            m.box(0.05, 0.05, 0.16).at(-0.16 + k * 0.3, 1.5, -0.25).paint("canvas")
        for side in (-1, 1):
            # A dinner plate for an eye, and a fin.
            with m.group() as eye:
                m.cylinder(0.24, 0.07, 12).paint("sparkWhite")
                m.cylinder(0.16, 0.09, 12).paint("canvasBlue" if side < 0 else "paintWhite")
                for x in (-0.05, 0.05):
                    m.cylinder(0.025, 0.11, 5).at(x, 0, 0).paint("eye")
            eye.tilt(z=-side * 90).at(side * 0.72, 0.95, 0.98)
            m.loft([[(side * 0.72, 0.42, 0.4), (side * 0.72, 0.54, 0.4), (side * 0.72, 0.54, -0.1), (side * 0.72, 0.42, -0.1)],
                    [(side * 1.3, 0.1, 0.1), (side * 1.3, 0.2, 0.1), (side * 1.24, 0.2, -0.45), (side * 1.24, 0.1, -0.45)]]).paint("canvasRed")
            m.loft([[(0, 1.02, -1.4), (0, 1.14, -1.4), (0, 1.14, -1.7), (0, 1.02, -1.7)],
                    [(side * 0.7, 1.34, -1.75), (side * 0.7, 1.42, -1.75), (side * 0.62, 1.42, -2.15), (side * 0.62, 1.34, -2.15)]]).paint("canvasBlue")
    whale.scale(0.85)


def _round(wide, tall, z, up, sides=8):
    return [(wide * math.cos((i + 0.5) / sides * math.tau), up + tall * math.sin((i + 0.5) / sides * math.tau), z)
            for i in range(sides)]


@ember("iron-finger-base")
def iron_finger_base(m, v):
    """The foot of a chime: a knuckle of slag with an iron socket in it."""
    m.lathe([(0.36, 0), (0.32, 0.14), (0.22, 0.24)], 8).paint("rockDark")
    m.lathe([(0.2, 0.2), (0.21, 0.28), (0.17, 0.34)], 8).paint("iron")
    m.box(0.12, 0.04, 0.2).at(0, 0.13, 0.26).tilt(x=20).paint("rockLight")


@ember("iron-finger", 2)
def iron_finger(m, v):
    """
    A chime like a finger: three lengths of iron pipe with folds between them, a
    nail at its tip, bent a little as if to tap. Lit while it rings.
    """
    glow = v == 1
    body = "coralOrange" if glow else "clothGrey"
    def limb(r0, r1, tall, colour):
        part = m.cylinder(r0, tall, 8, top=r1).paint(colour)
        return part.use("flame") if glow else part
    with m.group() as finger:
        limb(0.19, 0.18, 0.62, body)
        m.lathe([(0.2, 0.6), (0.215, 0.65), (0.2, 0.7)], 8).paint("brass")
        with m.group() as upper:
            limb(0.18, 0.17, 0.48, body)
            m.lathe([(0.185, 0.46), (0.2, 0.5), (0.185, 0.54)], 8).paint("brass")
            with m.group() as end:
                limb(0.17, 0.14, 0.32, body)
                cap = m.ball(0.145, 1).at(0, 0.18, 0).paint("coralYellow" if glow else "iron")
                if glow:
                    cap.use("flame")
                m.box(0.19, 0.22, 0.05).at(0, 0.14, -0.14).paint("ivoryWarm")
            end.tilt(x=15).at(0, 0.5, 0)
        upper.tilt(x=13).at(0, 0.65, 0)
    finger.tilt(x=4)


# ------------------------------------------------------------------ the tells of hidden places


@ember("blue-thread")
def blue_thread(m, v):
    """Wool as thick as a rope, in three loops between his fingers, and its end going down into the sand."""
    points = [(-0.7, 0.05, -0.5), (-0.35, 0.42, -0.2), (0.05, 0.1, 0.0), (0.38, 0.5, 0.12), (0.6, 0.12, 0.42),
              (0.3, 0.06, 0.75), (-0.15, 0.22, 0.7), (-0.4, 0.0, 0.95)]
    fine = []
    for i in range(len(points) - 1):
        for k in range(3):
            t = k / 3
            fine.append(tuple(a + (b - a) * t for a, b in zip(points[i], points[i + 1])))
    fine.append(points[-1])
    r = 0.1
    for i, (a, b) in enumerate(zip(fine, fine[1:])):
        ring = lambda p: [(p[0] + r, p[1], p[2]), (p[0], p[1] + r, p[2]), (p[0] - r, p[1], p[2]), (p[0], p[1] - r, p[2])]
        flat = lambda p: [(p[0], p[1], p[2] + r), (p[0], p[1] + r, p[2]), (p[0], p[1], p[2] - r), (p[0], p[1] - r, p[2])]
        across = abs(b[0] - a[0]) > abs(b[2] - a[2])
        shape = flat if across else ring
        m.loft([shape(a), shape(b)]).paint("canvasBlue" if i % 2 else "paintBlue")


@ember("nose-ladder")
def nose_ladder(m, v):
    """A ladder up to the clear nostril, and over by the other a cork the size of a barrel, put in against the draught."""
    for x in (-0.24, 0.24):
        m.box(0.09, 1.25, 0.09).tilt(x=-16).at(x, 0, 0.32).paint("plank")
    for i in range(4):
        m.box(0.5, 0.07, 0.07).at(0, 0.2 + i * 0.26, 0.26 - i * 0.075).paint("woodPale")
    # A pocket handkerchief, hung up to dry.
    m.box(0.44, 0.36, 0.05).tilt(x=-10).at(-0.02, 0.62, 0.2).paint("canvas")
    m.box(0.46, 0.06, 0.06).tilt(x=-10).at(-0.02, 0.7, 0.21).paint("canvasRed")


@ember("nose-cork", sits="wall")
def nose_cork(m, v):
    """The cork in his blocked nostril. It faces +z."""
    with m.group() as cork:
        m.lathe([(0.62, 0), (0.72, 0.42), (0.68, 0.5)], 10).paint("crate")
        m.cylinder(0.56, 0.03, 10).at(0, 0.5, 0).paint("woodPale")
        for x, z in ((-0.2, 0.1), (0.18, -0.16), (0.1, 0.24), (-0.1, -0.24)):
            m.box(0.12, 0.05, 0.1).at(x, 0.5, z).paint("crateDark")
    cork.tilt(x=90).at(0, 0.73, 0)


@ember("very-small-door")
def very_small_door(m, v):
    """A front door as high as a boot, in a foot of gum, with a lamp, a mat, a letter-box and a milk bottle."""
    m.lathe([(0.62, 0), (0.55, 0.24), (0.42, 0.78), (0.2, 0.95)], 9).scale(1, 1, 0.55).at(0, 0, -0.22).paint("ivoryWarm")
    m.box(0.42, 0.62, 0.1).at(0, 0.03, 0.08).paint("ivoryShade")
    m.box(0.33, 0.55, 0.1).at(0, 0.03, 0.11).paint("clothTeal")
    m.box(0.12, 0.06, 0.04).at(0, 0.36, 0.17).paint("brass")
    m.box(0.05, 0.05, 0.05).at(0.11, 0.24, 0.17).paint("sunGold")
    m.box(0.52, 0.07, 0.26).at(0, 0, 0.26).paint("rockLight")
    m.box(0.3, 0.03, 0.17).at(0, 0.07, 0.27).paint("canvasRed")
    m.box(0.05, 0.05, 0.14).at(0.3, 0.6, 0.12).paint("iron")
    m.box(0.12, 0.15, 0.12).at(0.3, 0.42, 0.2).paint("lantern").use("flame")
    m.cylinder(0.05, 0.13, 6).at(-0.32, 0.0, 0.26).paint("sparkWhite")
    m.cylinder(0.03, 0.05, 6).at(-0.32, 0.12, 0.26).paint("canvasRed")
    # Coins stacked by the step, ready for tonight.
    for i in range(4):
        m.cylinder(0.075, 0.03, 8).at(0.36 + (i % 2) * 0.012, i * 0.032, 0.36).paint("sunGold" if i % 2 else "brass")


@ember("eye-sand")
def eye_sand(m, v):
    """What gathers in the corner of an eye: a heap of fine gold sand, and somebody's small red spade."""
    m.lathe([(0.85, 0), (0.62, 0.2), (0.3, 0.44), (0.08, 0.52)], 10).scale(1.15, 1, 0.8).paint("lagoonSand")
    m.lathe([(0.42, 0), (0.24, 0.16), (0.05, 0.24)], 8).at(0.72, 0, 0.22).paint("sand")
    for x, y, z in ((-0.2, 0.38, 0.22), (0.18, 0.3, 0.36), (-0.44, 0.2, 0.3), (0.5, 0.2, 0.3)):
        m.box(0.07, 0.07, 0.07).tilt(z=45).at(x, y, z).paint("sunGold").use("flame")
    with m.group() as spade:
        m.box(0.06, 0.5, 0.06).at(0, 0.18, 0).paint("woodPale")
        m.box(0.2, 0.26, 0.05).at(0, 0, 0).paint("canvasRed")
        m.box(0.18, 0.06, 0.06).at(0, 0.66, 0).paint("canvasRed")
    spade.tilt(z=-22, x=-8).at(-0.42, 0.18, 0.18)
