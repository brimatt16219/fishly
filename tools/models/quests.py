"""
What the quests use (task 3.1): things to find, bring or plant, and the pieces
of the puzzles, from packages/content/src/quests.ts.

A puzzle's piece is two models: `<name>-base`, which stands still and stops
players, and `<name>`, which the game sets on it, turns or strikes. Its second
version is how it looks when it is right. Everything faces +z.
"""

import math

from kit import grow, model


@model("glass-float", "quests")
def glass_float(m, v):
    # A net maker's float, half in the sand: green glass in a web of rope.
    m.ball(0.3, 2).at(0, -0.06, 0).paint("poolTurquoise")
    m.ball(0.13).at(-0.12, 0.36, 0.14).paint("sparkWhite")
    for turn in (0, 60, 120):
        m.cylinder(0.32, 0.06, 10).tilt(x=90).turn(turn).at(0, 0.24, 0).paint("rope")
    m.cylinder(0.31, 0.07, 10).at(0, 0.2, 0).paint("rope")
    m.box(0.12, 0.14, 0.08).at(0, 0.54, 0).paint("rope")


@model("lost-axe", "quests")
def lost_axe(m, v):
    # Bitten into a stump, with a red cloth on the handle so that it is seen.
    m.lathe([(0.52, 0), (0.42, 0.14), (0.4, 0.46)], 9).paint("trunk")
    m.cylinder(0.37, 0.05, 9).at(0, 0.45, 0).paint("woodPale")
    m.cylinder(0.2, 0.03, 9).at(0, 0.49, 0).paint("crate")
    with m.group() as axe:
        m.box(0.1, 1.0, 0.1).at(0, 0.02, 0).paint("plank")
        m.box(0.09, 0.3, 0.44).at(0, -0.06, 0.12).paint("iron")
        m.box(0.07, 0.38, 0.12).at(0, -0.1, 0.36).paint("rockLight")
        m.box(0.14, 0.14, 0.14).at(0, 0.74, 0).paint("canvasRed")
        m.box(0.05, 0.3, 0.16).at(0, 0.5, -0.1).paint("canvasRed")
    axe.tilt(x=-34).at(0, 0.54, -0.1)


@model("coral-bed", "quests")
def coral_bed(m, v):
    # Raked sand in a ring of stones, waiting.
    m.cylinder(0.62, 0.1, 10).paint("ivoryLight")
    for i in range(9):
        a = math.radians(i * 40)
        m.box(0.24, 0.24, 0.2).turn(-i * 40).at(math.cos(a) * 0.66, 0, math.sin(a) * 0.66).paint(
            "ivoryShade" if i % 2 else "ivoryDark"
        )
    for x in (-0.24, 0, 0.24):
        m.box(0.06, 0.03, 0.8).at(x, 0.1, 0).paint("ivoryDark")


@model("coral-cutting", "quests")
def coral_cutting(m, v):
    # The same bed with a young coral in it.
    coral_bed(m, v)
    m.ball(0.2).scale(1, 0.7, 1).at(0, 0.06, 0).paint("ivory")
    for turn, lean, tall, colour in (
        (0, 0, 0.62, "coralPink"),
        (40, 30, 0.5, "coralOrange"),
        (160, 34, 0.46, "coralPink"),
        (280, 28, 0.54, "coralOrange"),
    ):
        with m.group() as branch:
            m.cylinder(0.075, tall, 6, top=0.055).paint(colour)
            m.ball(0.09).at(0, tall - 0.06, 0).paint("blossomLight")
        branch.tilt(x=lean).turn(turn).at(0, 0.14, 0)


@model("tied-ribbon", "quests")
def tied_ribbon(m, v):
    # Three bright ribbons on the top rail, longer than the old ones: one reaches the step.
    for x, colour, tall in ((-0.22, "canvasRed", 0.8), (0, "sunGold", 1.12), (0.22, "canvasRed", 0.72)):
        m.box(0.14, 0.14, 0.14).at(x, 1.09, 0.0).paint(colour)
        m.box(0.12, tall, 0.04).tilt(x=10).at(x, 1.12 - tall, 0.14).paint(colour).use("leaves")


@model("late-lamp", "quests")
def late_lamp(m, v):
    # A small lamp on a bent stick, for whoever comes home late: low, warm, and nobody's in particular.
    m.lathe([(0.24, 0), (0.18, 0.12), (0.06, 0.2)], 7).paint("rockDark")
    m.box(0.09, 1.5, 0.09).at(0, 0.06, 0).paint("trunk")
    m.box(0.52, 0.08, 0.08).at(0.2, 1.52, 0).paint("trunk")
    m.box(0.08, 0.1, 0.08).at(0.42, 1.44, 0).paint("rope")
    with m.group() as lamp:
        m.box(0.34, 0.06, 0.34).paint("iron")
        m.box(0.24, 0.32, 0.24).at(0, 0.06, 0).paint("lantern").use("flame")
        m.box(0.12, 0.2, 0.26).at(0, 0.1, 0).paint("sparkWhite").use("flame")
        for x in (-0.13, 0.13):
            for z in (-0.13, 0.13):
                m.box(0.04, 0.34, 0.04).at(x, 0.05, z).paint("iron")
        m.pyramid(0.4, 0.4, 0.16).at(0, 0.38, 0).paint("canvasRed")
    lamp.at(0.42, 0.92, 0)


@model("rod-stand", "quests")
def rod_stand(m, v):
    # What a rod stands in that waits for somebody: a round foot, a post behind it, and a brass ring.
    m.cylinder(0.42, 0.12, 10).paint("plank")
    m.cylinder(0.3, 0.08, 10).at(0, 0.12, 0).paint("crate")
    m.box(0.1, 1.3, 0.1).at(0, 0.1, -0.2).paint("plank")
    m.box(0.24, 0.08, 0.26).at(0, 1.2, -0.1).paint("sunGold")
    m.box(0.3, 0.1, 0.16).at(0, 0.2, -0.12).paint("sunGold")


# The sole of a giant's foot, going round from the heel at -z.
SOLE = (
    (-0.5, -1.95), (-0.12, -2.5), (0.36, -2.55), (0.76, -2.1), (0.8, -1.3), (0.8, -0.5), (0.98, 0.25), (1.05, 0.95),
    (0.72, 1.4), (0.15, 1.62), (-0.55, 1.6), (-1.02, 1.2), (-1.05, 0.6), (-0.72, 0.0), (-0.36, -0.6), (-0.44, -1.3),
)


@model("giant-footprint", "islet-hollowkeel-bar")
def giant_footprint(m, v):
    # Pressed into the sand by something very large: wet sand, with a raised lip.
    toes = [(-0.86, 1.98, 0.36, 0.44), (-0.2, 2.16, 0.26, 0.34), (0.3, 2.08, 0.24, 0.3), (0.74, 1.88, 0.22, 0.27), (1.1, 1.58, 0.2, 0.24)]
    layers = ((0.16, "ivoryLight", 0.0, 8), (0.0, "seabed", 0.03, 8), (-0.09, "seabedDeep", 0.05, 6))
    for wider, colour, y, sides in layers:
        m.land(grow(SOLE, wider * (1 if wider > 0 else 2.4)), y + 0.05, y).paint(colour)
        for x, z, rx, rz in toes:
            m.cylinder(1, 0.05, sides).scale(rx + wider, 1, rz + wider).at(x, y, z).paint(colour)


# ---------------------------------------------------------------- puzzles


@model("stone-owl-base", "quests")
def stone_owl_base(m, v):
    # A drum of old stone, with moss up one side.
    m.lathe([(0.62, 0), (0.56, 0.1), (0.46, 0.16), (0.42, 0.44), (0.52, 0.48), (0.52, 0.55)], 8).paint("rock")
    m.box(0.5, 0.14, 0.2).at(-0.2, 0, 0.42).paint("leaves")
    m.box(0.2, 0.3, 0.16).turn(-60).at(-0.42, 0.06, 0.16).paint("leavesLight")
    for turn in range(0, 360, 45):
        a = math.radians(turn)
        m.box(0.1, 0.05, 0.1).turn(turn).at(math.sin(a) * 0.46, 0.53, math.cos(a) * 0.46).paint("rockDark")


@model("stone-owl", "quests", variants=2)
def stone_owl(m, v):
    # Large eyes, so that which way it looks can be read from above.
    m.lathe([(0.32, 0), (0.4, 0.2), (0.38, 0.5), (0.3, 0.62)], 8).paint("rockLight")
    # The breast, and folded wings.
    m.box(0.42, 0.42, 0.12).at(0, 0.08, 0.32).paint("ivoryLight")
    for y in (0.14, 0.28, 0.4):
        m.box(0.3, 0.05, 0.05).at(0, y, 0.39).paint("rock")
    for x in (-1, 1):
        m.box(0.14, 0.5, 0.46).tilt(x=8).at(x * 0.36, 0.06, -0.04).paint("rock")
        m.box(0.12, 0.08, 0.16).at(x * 0.14, 0, 0.38).paint("brass")
    m.box(0.34, 0.1, 0.3).tilt(x=-14).at(0, 0.02, -0.4).paint("rock")
    # The head: broad, with tufts and a face like a dish.
    m.box(0.74, 0.44, 0.56).bevel(0.08).at(0, 0.58, 0.02).paint("rockLight")
    for x in (-1, 1):
        m.pyramid(0.2, 0.26, 0.2).tilt(z=-14 * x).at(x * 0.27, 0.96, 0.02).paint("rock")
        m.box(0.31, 0.31, 0.08).at(x * 0.18, 0.65, 0.29).paint("ivoryLight")
        eye = m.box(0.2, 0.2, 0.08).at(x * 0.18, 0.7, 0.34)
        if v == 0:
            eye.paint("eye")
        else:
            eye.paint("sunGold").use("flame")
            m.box(0.08, 0.08, 0.04).at(x * 0.18, 0.76, 0.4).paint("eye")
    m.pyramid(0.14, 0.2, 0.16).tilt(x=150).at(0, 0.78, 0.36).paint("brass")
    m.box(0.62, 0.08, 0.3).at(0, 1.0, -0.06).paint("leaves")
    if v == 1:
        # Awake, it shows from every side: gold at its ears, down its back and on its wings.
        for x in (-1, 1):
            m.pyramid(0.12, 0.16, 0.12).tilt(z=-14 * x).at(x * 0.3, 1.1, 0.02).paint("sunGold").use("flame")
            m.box(0.04, 0.26, 0.08).tilt(x=8).at(x * 0.44, 0.2, -0.02).paint("sunGold").use("flame")
        m.box(0.14, 0.14, 0.05).at(0, 0.72, -0.27).paint("sunGold").use("flame")
        m.box(0.08, 0.24, 0.05).at(0, 0.24, -0.39).paint("sunGold").use("flame")


@model("song-bowl-base", "quests")
def song_bowl_base(m, v):
    # Three short legs of ivory stone round a post.
    m.cylinder(0.62, 0.1, 10).paint("ivoryDark")
    m.lathe([(0.3, 0.1), (0.2, 0.3), (0.34, 0.6)], 8).paint("ivory")
    for turn in (0, 120, 240):
        a = math.radians(turn)
        m.box(0.14, 0.5, 0.2).turn(turn).at(math.sin(a) * 0.4, 0.1, math.cos(a) * 0.4).paint("ivoryLight")


@model("song-bowl", "quests", variants=2)
def song_bowl(m, v):
    # Bronze, wide enough to sit in, with water in it that lights while it rings.
    m.lathe([(0.22, 0), (0.52, 0.14), (0.66, 0.38), (0.62, 0.42)], 12).paint("bronze")
    m.lathe([(0.67, 0.34), (0.7, 0.42), (0.58, 0.44)], 12).paint("sunGold")
    water = m.cylinder(0.56, 0.03, 12).at(0, 0.42, 0)
    if v == 0:
        water.paint("poolDeep")
    else:
        water.paint("sparkAqua").use("flame")
        m.cylinder(0.32, 0.02, 12).at(0, 0.45, 0).paint("sparkWhite").use("flame")
    # The striker, hung on the rim.
    m.box(0.08, 0.08, 0.6).turn(35).at(0.52, 0.45, 0.34).paint("plank")
    m.ball(0.1).at(0.69, 0.4, 0.58).paint("canvasRed")
