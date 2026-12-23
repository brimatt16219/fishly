"""
Bobbers that players blow at the kiln of Glasswrack (task 4.12). One model for
each shape in packages/content/src/glasswrackKiln.ts, `bobber-blown-<shape>`,
and one version of `blown-heart` for each thing that can sit in the bubble.

The glass is a `tint` surface and the bubble inside it a `trim`, which the page
paints in the colour of the glass and in a paler one (`character/blownGlass.ts`).
A shape's second version is how it looks from a bite on: its bubble lights up.
They face +z, as all bobbers do, and the heart is laid on the front of the
bubble, at the height and depth given there as `bubble`.
"""

import math

from kit import model
from rods import grip, length, reel, ring_on, rod, shaft

# In the order of the game data.
HEARTS = ("beads", "flame", "star", "flower", "pearl", "minnow", "moon")


def blown(shape):
    return model("bobber-blown-" + shape, "bobbers", variants=2, sits="water")


def bubble(m, v, y, z, r=0.125):
    """The bubble, seen through the front of the glass: a pale round, brighter from a bite on."""
    m.cylinder(r + 0.022, 0.05, 10).tilt(x=90).at(0, y, z - 0.045).paint("glassDeep").use("tint")
    m.cylinder(r, 0.05, 10).tilt(x=90).at(0, y, z - 0.03).paint("glassWhite" if v == 0 else "sparkWhite").use("trim" if v == 0 else "flame")


def shine(m, x, y, z, size=0.07):
    m.box(size, size, 0.04).at(x, y, z).paint("sparkWhite")


def cord(m, y, colour="brass"):
    m.cylinder(0.05, 0.06, 6).at(0, y, 0).paint(colour)
    m.cylinder(0.03, 0.05, 5).at(0, y + 0.05, 0).paint("rope")


@blown("float")
def float_(m, v):
    m.ball(0.22, 2).at(0, -0.15, 0).paint("glassGreen").use("tint")
    bubble(m, v, 0.07, 0.215)
    shine(m, -0.13, 0.17, 0.12)
    cord(m, 0.27)


@blown("drop")
def drop(m, v):
    m.lathe([(0.06, -0.16), (0.18, -0.08), (0.215, 0.05), (0.16, 0.2), (0.07, 0.36), (0.02, 0.5)], 10).paint("glassGreen").use("tint")
    bubble(m, v, 0.045, 0.215, 0.115)
    shine(m, -0.11, 0.2, 0.09, 0.06)
    cord(m, 0.46)


@blown("bell")
def bell(m, v):
    m.lathe([(0.27, -0.12), (0.25, -0.06), (0.2, 0.02), (0.185, 0.18), (0.12, 0.3), (0.05, 0.33)], 10).paint("glassGreen").use("tint")
    m.lathe([(0.29, -0.13), (0.285, -0.08)], 10).paint("glassDeep").use("tint")
    m.ball(0.06).at(0, -0.2, 0).paint("brass")
    bubble(m, v, 0.1, 0.2, 0.105)
    shine(m, -0.12, 0.22, 0.1, 0.055)
    cord(m, 0.31)


@blown("bottle")
def bottle(m, v):
    m.lathe([(0.17, -0.16), (0.2, -0.1), (0.2, 0.14), (0.15, 0.24), (0.075, 0.29), (0.07, 0.42), (0.095, 0.43), (0.095, 0.48)], 10).paint("glassGreen").use("tint")
    bubble(m, v, 0.03, 0.205, 0.12)
    shine(m, -0.11, 0.16, 0.13, 0.055)
    m.cylinder(0.06, 0.1, 6).at(0, 0.46, 0).paint("crate")


@blown("hourglass")
def hourglass(m, v):
    m.lathe([(0.17, -0.15), (0.2, -0.05), (0.19, 0.06), (0.07, 0.17), (0.06, 0.21), (0.15, 0.3), (0.17, 0.38), (0.13, 0.45)], 10).paint("glassGreen").use("tint")
    m.lathe([(0.21, -0.19), (0.21, -0.14)], 8).paint("brass")
    m.lathe([(0.18, 0.44), (0.18, 0.49)], 8).paint("brass")
    bubble(m, v, -0.0, 0.195, 0.11)
    shine(m, -0.08, 0.36, 0.13, 0.05)
    cord(m, 0.48)


@blown("horn")
def horn(m, v):
    # Drawn out and wound round itself as it cooled.
    turns = 9
    for i in range(turns):
        a = i * 0.75
        r = 0.2 * (1 - i / turns) ** 0.7
        m.lathe([(r * 0.9, 0), (r, 0.05), (r * 0.8, 0.1)], 8).at(0.05 * math.cos(a), -0.16 + i * 0.075, 0.05 * math.sin(a)).turn(i * 20).paint(
            "glassGreen" if i % 2 else "glassDeep"
        ).use("tint")
    bubble(m, v, -0.02, 0.215, 0.105)
    shine(m, -0.07, 0.25, 0.09, 0.05)
    cord(m, 0.5)


@blown("star")
def star(m, v):
    points = []
    for i in range(10):
        reach = 0.31 if i % 2 == 0 else 0.165
        a = math.tau * i / 10
        points.append((reach * math.sin(a), 0.1 + reach * math.cos(a)))
    back = [(0, 0.1, -0.14)] * 10
    rim = [(x, y, 0) for x, y in points]
    front = [(x * 0.42, 0.1 + (y - 0.1) * 0.42, 0.13) for x, y in points]
    m.loft([back, rim, front]).paint("glassGreen").use("tint")
    bubble(m, v, 0.1, 0.155, 0.115)
    shine(m, -0.02, 0.29, 0.06, 0.05)
    cord(m, 0.38)


@blown("fish")
def fish(m, v):
    with m.group() as whole:
        m.ball(0.17, 2).scale(1.45, 1, 0.95).at(0, -0.1, 0).paint("glassGreen").use("tint")
        for side in (-1, 1):
            m.box(0.12, 0.22, 0.06).tilt(z=side * 36).at(-0.3, 0.02 + side * 0.05 - 0.08, 0).paint("glassDeep").use("tint")
        m.prism(0.2, 0.12, 0.05).at(-0.02, 0.2, 0).paint("glassDeep").use("tint")
        m.box(0.055, 0.055, 0.03).at(0.17, 0.09, 0.12).paint("eye")
    bubble(m, v, 0.05, 0.175, 0.105)
    shine(m, 0.08, 0.17, 0.1, 0.05)
    cord(m, 0.28)


@model("blown-heart", "bobbers", variants=len(HEARTS), sits="water")
def blown_heart(m, v):
    """What sits in the bubble: a small thing in strong colours, its middle at the origin, facing +z."""
    heart = HEARTS[v]
    flat = lambda width, high, x, y, colour, z=0.0: m.box(width, high, 0.03).at(x, y - high / 2, z).paint(colour)
    if heart == "beads":
        for x, y, size in ((-0.045, 0.03, 0.05), (0.04, 0.05, 0.035), (0.03, -0.035, 0.055), (-0.04, -0.05, 0.03)):
            flat(size, size, x, y, "canvasBlue")
    elif heart == "flame":
        flat(0.11, 0.08, 0, -0.035, "coralRed")
        flat(0.075, 0.08, 0.005, 0.015, "coralOrange", 0.01)
        flat(0.04, 0.06, 0.01, 0.06, "coralOrange", 0.01)
        flat(0.05, 0.05, 0, -0.035, "sunGold", 0.02)
    elif heart == "star":
        flat(0.17, 0.045, 0, 0, "sunGold")
        flat(0.045, 0.17, 0, 0, "sunGold")
        flat(0.09, 0.09, 0, 0, "coralYellow", 0.01)
        flat(0.04, 0.04, 0, 0, "sparkWhite", 0.02)
    elif heart == "flower":
        for a in range(5):
            t = a / 5 * math.tau
            flat(0.06, 0.06, 0.055 * math.sin(t), 0.055 * math.cos(t), "coralMagenta")
        flat(0.05, 0.05, 0, 0, "sunGold", 0.015)
    elif heart == "pearl":
        m.ball(0.065, 2).at(0, -0.065, 0.0).paint("blossomLight")
        flat(0.035, 0.035, -0.02, 0.025, "sparkWhite", 0.05)
    elif heart == "minnow":
        m.box(0.12, 0.065, 0.03).at(0.015, -0.033, 0).paint("paintBlue")
        flat(0.045, 0.1, -0.065, 0, "paintBlue")
        flat(0.03, 0.03, 0.045, 0.01, "sparkWhite", 0.015)
    else:
        m.cylinder(0.075, 0.03, 10).tilt(x=90).at(0, 0, 0).paint("clothPurple")
        m.cylinder(0.06, 0.03, 10).tilt(x=90).at(0.035, 0.02, 0.012).paint("glassWhite")


# --- What the Ember Isles give and ask for besides -----------------------------------------------


@model("bobber-late-bloom", "bobbers", variants=2, sits="water")
def late_bloom(m, v):
    """A bud of ember on two leaves. At a bite it is wide open."""
    for a in range(4):
        m.box(0.22, 0.03, 0.12).tilt(z=12).turn(a * 90 + 20).at(0.13 * math.cos(math.radians(a * 90 + 20)), -0.02, -0.13 * math.sin(math.radians(a * 90 + 20))).paint("cinderLeaf")
    m.ball(0.12, 1).at(0, -0.16, 0).paint("cinderStem")
    if v == 0:
        m.lathe([(0.07, 0), (0.15, 0.1), (0.12, 0.24), (0.02, 0.4)], 8).at(0, 0.02, 0).paint("emberPetal")
        for a in range(4):
            m.box(0.05, 0.22, 0.04).at(0.13 * math.cos(a * 1.57), 0.04, 0.13 * math.sin(a * 1.57)).paint("emberGold")
        m.box(0.04, 0.05, 0.04).at(0, 0.4, 0).paint("emberWhite").use("flame")
    else:
        for tier, (count, out, high, colour) in enumerate(((7, 0.27, 0.16, "emberPetal"), (6, 0.18, 0.24, "emberGold"))):
            for i in range(count):
                a = (i + tier * 0.5) / count * math.tau
                x, z = math.cos(a), math.sin(a)
                w = 0.085
                m.loft([[(0.04 * x - w * z * 0.5, 0.04, 0.04 * z + w * x * 0.5), (0.04 * x + w * z * 0.5, 0.04, 0.04 * z - w * x * 0.5), (0.02 * x, 0.0, 0.02 * z)], [(out * 0.7 * x - w * z, high * 0.6, out * 0.7 * z + w * x), (out * 0.7 * x + w * z, high * 0.6, out * 0.7 * z - w * x), (out * 0.7 * x, high * 0.5, out * 0.7 * z)], [(out * x, high, out * z)] * 3]).paint(colour)
        m.ball(0.09, 1).at(0, 0.08, 0).paint("emberWhite").use("flame")
        m.cylinder(0.02, 0.2, 5).at(0, 0.2, 0).paint("emberGold")


@model("bobber-runaway-kite", "bobbers", variants=2, sits="water")
def runaway_kite(m, v):
    """A reel of string afloat, and a very small kite standing in the wind over it. At a bite it is pulled down flat."""
    m.cylinder(0.15, 0.05, 9).at(0, -0.12, 0).paint("woodPale")
    m.cylinder(0.11, 0.14, 9).at(0, -0.08, 0).paint("canvasRed")
    m.cylinder(0.15, 0.05, 9).at(0, 0.05, 0).paint("woodPale")
    points = ((0, 0.24), (0.17, 0.05), (0, -0.2), (-0.17, 0.05))
    with m.group() as kite:
        for i in range(4):
            p, q = points[i], points[(i + 1) % 4]
            m.loft([[(0, 0.05, 0.035), (p[0], p[1], 0), (q[0], q[1], 0)], [(0, 0.05, 0.0), (p[0], p[1], -0.03), (q[0], q[1], -0.03)]]).paint("poolTurquoise" if i % 2 else "sunGold")
        for i, y in enumerate((-0.26, -0.36)):
            m.box(0.11, 0.05, 0.03).at(0.03 if i else -0.03, y, 0).paint("coralMagenta")
    m.box(0.035, 0.2 if v else 0.3, 0.035).at(0, 0.08, 0).tilt(z=-16 if v == 0 else -50).paint("paintWhite")
    if v == 0:
        kite.at(0.09, 0.56, 0).tilt(z=-14)
    else:
        kite.at(0.2, 0.3, 0.05).tilt(z=-68)


@model("live-coal", "quests")
def live_coal(m, v):
    """One coal in a nest of ash that has never been out."""
    m.lathe([(0.42, 0), (0.34, 0.09), (0.2, 0.1)], 9).paint("ashDark")
    m.rock(0.2, 0.25).at(0, 0.05, 0).paint("coralOrange").use("flame")
    m.rock(0.12, 0.25).at(0.1, 0.16, 0.06).paint("blackSandLight")
    m.box(0.07, 0.05, 0.05).at(-0.08, 0.2, 0.1).paint("sunGold").use("flame")


@model("bed-clinker", "quests")
def bed_clinker(m, v):
    """What has to come out of a bed before anything goes in."""
    m.rock(0.27, 0.3).paint("clothGrey")
    m.rock(0.16, 0.3).at(0.2, 0, 0.12).paint("blackSandLight")
    m.box(0.12, 0.04, 0.05).at(-0.04, 0.2, 0.14).paint("rockLight")


@model("lost-washing", "quests")
def lost_washing(m, v):
    """A shirt that has gone as far as the first stone, and a sock beside it."""
    m.rock(0.24, 0.25).at(-0.1, 0, -0.1).paint("bluffRock")
    m.box(0.5, 0.06, 0.42).at(0.02, 0.16, 0).tilt(x=14, z=-10).turn(20).paint("coralPink")
    for side in (-1, 1):
        m.box(0.3, 0.06, 0.15).at(side * 0.34, 0.08, 0.02).tilt(z=side * -18).turn(20 + side * 24).paint("coralPink")
    m.box(0.14, 0.05, 0.4).at(0.42, 0.02, 0.34).turn(60).paint("paintWhite")
    m.box(0.14, 0.055, 0.1).at(0.32, 0.02, 0.28).turn(60).paint("paintBlue")


@rod("highflier-rod")
def highflier(m, v):
    """Two splits of reed bound side by side with string, a kite's bow at the butt and pennants up the shaft."""
    for side in (-1, 1):
        for i in range(6):
            a, b = i / 6, (i + 1) / 6
            apart = lambda t: side * 0.034 * (1 - t) ** 0.6
            length(m, 0.042 - 0.006 * a, 0.042 - 0.006 * b, 0.12 + 1.78 * a, 0.12 + 1.78 * b, "reedStem" if i % 2 else "woodPale", 5, apart(a), 0, apart(b), 0)
    length(m, 0.036, 0.034, 1.6, 1.9, "paintWhite", 5)
    grip(m, "canvasBlue", 0.062)
    for z, colour in ((0.3, "canvasRed"), (0.62, "sunGold"), (0.94, "canvasRed"), (1.26, "sunGold"), (1.56, "canvasRed")):
        ring_on(m, z, colour, 0.075, 0.07)
    for i, (z, colour) in enumerate(((0.62, "poolTurquoise"), (0.94, "coralPink"), (1.26, "sunGold"))):
        m.loft([[(0, -0.05, z - 0.07), (0, -0.05, z + 0.07), (0.02, -0.26, z - 0.02)], [(0.03, -0.05, z - 0.07), (0.03, -0.05, z + 0.07), (0.05, -0.26, z - 0.02)]]).paint(colour)
    for side in (-1, 1):
        m.loft([[(0, 0, -0.26), (side * 0.15, 0.1, -0.3), (side * 0.15, -0.1, -0.3)], [(0, 0, -0.3), (side * 0.15, 0.1, -0.34), (side * 0.15, -0.1, -0.34)]]).paint("canvasRed" if side > 0 else "paintWhite")
    reel(m, "woodPale", "canvasRed", 0.135, 0.22, -0.16)
