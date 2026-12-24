"""
Bobbers: what floats at the end of a player's line (task 2.5). Each is named
`bobber-<id>` with the id from packages/content/src/bobbers.ts, and a test
fails if one there has no model. They sit on the water: the origin is where
the sea's surface crosses them, and the line is tied to the top. They face +z.

At 16 pixels a metre a bobber is only five or six pixels wide, so each is a
simple shape in two or three strong colours, larger than a real one.
"""

import math

from kit import model


def bobber(name):
    return model("bobber-" + name, "bobbers", sits="water")


@bobber("red-cap")
def red_cap(m, v):
    m.lathe([(0.06, -0.12), (0.15, -0.04), (0.16, 0.04)], 8).paint("paintWhite")
    m.lathe([(0.16, 0.04), (0.13, 0.14), (0.05, 0.19)], 8).paint("paintRed")
    m.cylinder(0.03, 0.09, 5).at(0, 0.18, 0).paint("eye")


@bobber("striped-quill")
def striped_quill(m, v):
    m.lathe([(0.03, -0.14), (0.1, -0.02), (0.1, 0.04), (0.05, 0.1)], 8).paint("woodPale")
    for i in range(4):
        m.cylinder(0.055 - i * 0.006, 0.11, 6, top=0.05 - i * 0.006).at(0, 0.09 + i * 0.11, 0).paint(
            "paintWhite" if i % 2 else "paintBlue"
        )
    m.ball(0.05).at(0, 0.51, 0).paint("canvasRed")


@bobber("bath-duck")
def bath_duck(m, v):
    m.ball(0.17, 2).scale(1, 0.75, 1.3).at(0, -0.08, 0).paint("windowLit")
    # A tail turned up behind.
    m.pyramid(0.16, 0.14, 0.12).tilt(x=-35).at(0, 0.08, -0.17).paint("windowLit")
    m.ball(0.12, 2).at(0, 0.13, 0.1).paint("windowLit")
    m.box(0.11, 0.045, 0.1).at(0, 0.21, 0.24).paint("canvasRed")
    for x in (-0.085, 0.085):
        m.box(0.04, 0.05, 0.04).at(x, 0.26, 0.18).paint("eye")
        m.ball(0.09).scale(0.4, 0.6, 1.1).at(x * 1.8, 0.0, -0.03).paint("clothMustard")


@bobber("little-buoy")
def little_buoy(m, v):
    m.cylinder(0.19, 0.12, 8).at(0, -0.08, 0).paint("paintRed")
    m.lathe([(0.17, 0.04), (0.12, 0.17)], 8).paint("paintWhite")
    m.lathe([(0.12, 0.17), (0.08, 0.29)], 8).paint("paintRed")
    m.cylinder(0.025, 0.16, 5).at(0, 0.29, 0).paint("iron")
    # The crossed plates that make a buoy easy to see.
    for turn in (45, -45):
        m.box(0.16, 0.12, 0.03).turn(turn).at(0, 0.36, 0).paint("iron")


@bobber("paper-boat")
def paper_boat(m, v):
    # Folded from one sheet: a hull with its ends turned up, and the point of
    # the fold standing in the middle like a sail.
    def hull(long, wide, ends, sides):
        return [(-long, ends, 0), (0, sides, wide), (long, ends, 0), (0, sides, -wide)]

    with m.group() as boat:
        m.loft([hull(0.13, 0.06, -0.07, -0.07), hull(0.22, 0.12, 0.04, 0.02)]).paint("canvasBlue")
        m.loft([hull(0.22, 0.12, 0.04, 0.02), hull(0.32, 0.17, 0.2, 0.1)]).paint("paintWhite")
        m.prism(0.34, 0.36, 0.05).at(0, 0.06, 0).paint("canvas")
        m.box(0.1, 0.1, 0.07).at(0, 0.14, 0).paint("canvasRed")
    boat.turn(-20)


@bobber("sleepy-turtle")
def sleepy_turtle(m, v):
    with m.group() as shell:
        m.lathe([(0.2, -0.02), (0.21, 0.03), (0.15, 0.13), (0.06, 0.18)], 8).paint("leaves")
        m.cylinder(0.215, 0.035, 8).at(0, -0.02, 0).paint("woodPale")
        m.box(0.12, 0.03, 0.12).at(0, 0.165, 0).paint("clothMustard")
        for i in range(4):
            angle = math.radians(45 + i * 90)
            m.box(0.08, 0.06, 0.08).at(0.14 * math.sin(angle), 0.07, 0.14 * math.cos(angle)).paint(
                "clothMustard"
            )
    shell.at(0, 0, -0.03)
    m.ball(0.1, 2).at(0, -0.01, 0.23).paint("leavesLight")
    # Shut eyes.
    for x in (-0.05, 0.05):
        m.box(0.05, 0.02, 0.02).at(x, 0.1, 0.325).paint("eye")
    for x in (-1, 1):
        m.box(0.14, 0.04, 0.09).turn(x * 25).at(x * 0.22, -0.02, 0.11).paint("leavesLight")
        m.box(0.09, 0.04, 0.07).turn(x * -30).at(x * 0.17, -0.02, -0.2).paint("leavesLight")


@bobber("quay-lantern")
def quay_lantern(m, v):
    # A float of quay planks with a harbour lantern stood on it, lit at dusk.
    m.cylinder(0.17, 0.08, 8).at(0, -0.05, 0).paint("plankDark")
    m.box(0.22, 0.04, 0.22).at(0, 0.03, 0).paint("iron")
    m.box(0.17, 0.2, 0.17).at(0, 0.07, 0).paint("lantern").use("lamp")
    for x in (-0.09, 0.09):
        for z in (-0.09, 0.09):
            m.box(0.03, 0.2, 0.03).at(x, 0.07, z).paint("iron")
    m.pyramid(0.28, 0.12, 0.28).at(0, 0.27, 0).paint("iron")
    m.light(0, 0.17, 0)


@bobber("doorstep-lamp")
def doorstep_lamp(m, v):
    # A stone step no longer than a thumb, a lamp on it and a mat before it.
    m.box(0.36, 0.09, 0.26).at(0, -0.05, 0).paint("fenStone")
    m.box(0.3, 0.03, 0.2).at(0, 0.04, 0).paint("fenStoneTop")
    m.box(0.14, 0.02, 0.08).at(-0.08, 0.07, 0.06).paint("roof")
    m.box(0.13, 0.03, 0.13).at(0.05, 0.07, -0.02).paint("bogWood")
    m.box(0.1, 0.16, 0.1).at(0.05, 0.1, -0.02).paint("lantern").use("lamp")
    m.pyramid(0.17, 0.09, 0.17).at(0.05, 0.26, -0.02).paint("bogWood")
    m.light(0.05, 0.2, 0)


@bobber("cradle-mobile")
def cradle_mobile(m, v):
    # A hoop on a stalk with the four things he dreams of hung from it.
    m.cylinder(0.12, 0.09, 8).at(0, -0.05, 0).paint("woodPale")
    m.cylinder(0.02, 0.42, 5).paint("trunk")
    m.lathe([(0.17, 0.36), (0.19, 0.38), (0.17, 0.4)], 10).paint("woodPale")
    for i, colour in enumerate(("canvasBlue", "cloudWhite", "birchLeaf", "lantern")):
        a = i / 4 * math.tau + 0.5
        x, z = 0.18 * math.cos(a), 0.18 * math.sin(a)
        m.box(0.012, 0.12, 0.012).at(x, 0.26, z).paint("rope")
        piece = m.ball(0.055).at(x, 0.16, z).paint(colour)
        if i == 3:
            piece.use("flame")


@bobber("fallen-star")
def fallen_star(m, v):
    def star(radius, z):
        ring = []
        for i in range(10):
            reach = radius if i % 2 == 0 else radius * 0.48
            angle = math.tau * i / 10
            ring.append((reach * math.sin(angle), 0.16 + reach * math.cos(angle), z))
        return ring

    with m.group() as whole:
        middle = [(0, 0.16, 0.11)] * 10
        back = [(0, 0.16, -0.11)] * 10
        m.loft([back, star(0.25, 0.0), middle]).paint("windowLit")
        for x in (-0.05, 0.05):
            m.box(0.035, 0.07, 0.04).at(x, 0.13, 0.07).paint("eye")
    # It landed a little crooked.
    whole.tilt(z=12)


@bobber("paint-pot")
def paint_pot(m, v):
    m.cylinder(0.15, 0.26, 8).at(0, -0.06, 0).paint("canvas")
    m.cylinder(0.165, 0.035, 8).at(0, 0.19, 0).paint("iron")
    m.cylinder(0.13, 0.02, 8).at(0, 0.215, 0).paint("clothPurple")
    # Every colour that ever went in it has run down the side.
    colours = ("paintRed", "clothMustard", "leavesLight", "paintBlue", "clothPurple", "clothTeal")
    for i, colour in enumerate(colours):
        angle = math.tau * (i + 0.5) / len(colours)
        long = 0.12 + 0.05 * (i % 3)
        m.box(0.1, long, 0.04).turn(math.degrees(angle)).at(
            0.145 * math.sin(angle), 0.2 - long, 0.145 * math.cos(angle)
        ).paint(colour)
    with m.group() as brush:
        m.cylinder(0.02, 0.24, 5).paint("woodPale")
        m.box(0.06, 0.05, 0.04).at(0, -0.02, 0).paint("iron")
    brush.tilt(z=-22).at(0.02, 0.22, 0)


@bobber("golden-float")
def golden_float(m, v):
    m.lathe([(0.06, -0.12), (0.17, -0.03), (0.18, 0.04)], 8).paint("brass")
    m.cylinder(0.19, 0.04, 8).at(0, 0.03, 0).paint("paintWhite")
    m.lathe([(0.17, 0.07), (0.14, 0.16), (0.09, 0.2)], 8).paint("windowLit")
    # A crown for a species mastered to the end.
    m.cylinder(0.1, 0.05, 6, top=0.11).at(0, 0.19, 0).paint("brass")
    for i in range(5):
        angle = math.tau * i / 5
        m.pyramid(0.07, 0.12, 0.05).turn(math.degrees(angle)).at(
            0.09 * math.sin(angle), 0.23, 0.09 * math.cos(angle)
        ).paint("lantern")
    m.ball(0.045).at(0, 0.22, 0).paint("canvasRed")


@bobber("little-whale")
def little_whale(m, v):
    # Awake and pleased with itself. The game gives it a spout.
    m.ball(0.2, 2).scale(1, 0.85, 1.25).at(0, -0.12, 0.03).paint("fishBlue")
    m.box(0.24, 0.05, 0.2).at(0, -0.04, 0.17).paint("paintWhite")
    with m.group() as tail:
        m.box(0.08, 0.07, 0.2).at(0, 0, -0.08).paint("fishBlue")
        for x in (-1, 1):
            m.box(0.17, 0.05, 0.1).turn(x * 28).at(x * 0.09, 0.02, -0.19).paint("fishBlue")
    tail.tilt(x=38).at(0, 0.05, -0.2)
    for x in (-0.135, 0.135):
        m.box(0.045, 0.06, 0.05).at(x, 0.08, 0.17).paint("eye")
        m.box(0.12, 0.03, 0.08).turn(x * -120).at(x * 1.45, -0.03, 0.02).paint("fishBlue")
    m.cylinder(0.035, 0.03, 6).at(0, 0.21, 0.02).paint("sparkWhite")


@bobber("bottled-ship")
def bottled_ship(m, v):
    # A bottle on its side, cut open along the top so that the ship inside
    # shows. It lies across the screen as the game first shows it.
    def deck(long, wide, y):
        return [(-long, y, 0), (-long * 0.6, y, wide), (long * 0.7, y, wide), (long, y, 0)] + [
            (long * 0.7, y, -wide),
            (-long * 0.6, y, -wide),
        ]

    with m.group() as whole:
        with m.group() as bottle:
            m.cylinder(0.15, 0.46, 8).at(0, -0.27, 0).paint("sparkAqua")
            m.lathe([(0.15, 0.19), (0.065, 0.27), (0.06, 0.34)], 8).paint("sparkAqua")
            m.cylinder(0.05, 0.08, 6).at(0, 0.33, 0).paint("woodPale")
        bottle.tilt(z=-90).at(0, -0.03, 0)
        m.loft([deck(0.13, 0.05, 0.07), deck(0.2, 0.09, 0.2)]).at(-0.04, 0, 0).paint("plankDark")
        m.box(0.03, 0.32, 0.03).at(-0.04, 0.2, 0).paint("trunk")
        # A mainsail behind the mast and a jib before it, and a small flag.
        m.prism(0.17, 0.25, 0.03).at(-0.14, 0.24, 0).paint("paintWhite")
        m.prism(0.13, 0.2, 0.03).at(0.05, 0.24, 0).paint("canvas")
        m.box(0.1, 0.05, 0.03).at(0.02, 0.48, 0).paint("canvasRed")
    whole.turn(45)


@bobber("teacup-crab")
def teacup_crab(m, v):
    # A hermit crab that has moved into somebody's best china.
    with m.group() as cup:
        m.lathe([(0.09, -0.12), (0.19, 0.0), (0.21, 0.15)], 8).paint("paintWhite")
        m.cylinder(0.215, 0.045, 8).at(0, 0.05, 0).paint("paintBlue")
        m.box(0.12, 0.11, 0.04).at(-0.25, 0.01, 0).paint("paintWhite")
    cup.tilt(z=14)
    m.ball(0.13, 2).scale(1.1, 0.8, 1).at(0.02, 0.1, 0.02).paint("coralOrange")
    for x in (-0.07, 0.07):
        m.cylinder(0.022, 0.12, 5).at(x + 0.02, 0.26, 0.08).paint("coralOrange")
        m.ball(0.04).at(x + 0.02, 0.35, 0.08).paint("eye")
    # One big claw over the rim, one small.
    m.box(0.13, 0.12, 0.1).turn(20).at(0.23, 0.13, 0.14).paint("coralRed")
    m.box(0.08, 0.08, 0.08).turn(-20).at(-0.17, 0.15, 0.15).paint("coralRed")


@bobber("pearl-clam")
def pearl_clam(m, v):
    def shell(y, height):
        with m.group() as half:
            m.lathe([(0.12, 0), (0.24, 0.07), (0.23, 0.11)], 9).paint("coralLavender")
            for i in range(5):
                a = math.radians(-60 + i * 30)
                m.box(0.05, 0.12, 0.05).at(math.sin(a) * 0.22, 0.0, math.cos(a) * 0.22).paint(
                    "blossomLight"
                )
        return half.scale(1, height, 1).at(0, y, 0)

    shell(-0.12, 1)
    m.cylinder(0.2, 0.03, 9).at(0, -0.02, 0).paint("coralPink")
    m.ball(0.095, 2).at(0, 0.0, 0.06).paint("sparkWhite").use("flame")
    # The lid, held open from the back.
    with m.group() as lid:
        m.lathe([(0.23, 0), (0.22, 0.05), (0.1, 0.12)], 9).at(0, 0, 0.2).paint("coralLavender")
        m.cylinder(0.2, 0.015, 9).at(0, -0.02, 0.2).paint("blossomLight")
        for i in range(3):
            m.box(0.05, 0.05, 0.3).turn(-28 + i * 28).at(-0.09 + i * 0.09, 0.075, 0.24).paint(
                "blossomLight"
            )
    lid.tilt(x=-58).at(0, 0.03, -0.2)


@model("bobber-dreaming-god", "bobbers", variants=2, sits="water")
def dreaming_god(m, v):
    # A small stone head like the one the stair was cut for. Version 0 sleeps;
    # version 1, which the game shows at a bite, has its eyes open.
    m.lathe([(0.14, -0.16), (0.2, -0.04), (0.2, 0.16), (0.15, 0.26)], 8).paint("ivoryLight")
    # A crown cut in steps.
    m.box(0.3, 0.06, 0.3).at(0, 0.24, 0).paint("sunGold")
    m.box(0.2, 0.07, 0.2).at(0, 0.3, 0).paint("ivoryDark")
    m.box(0.1, 0.07, 0.1).at(0, 0.37, 0).paint("sunGold")
    m.box(0.06, 0.13, 0.08).at(0, 0.02, 0.19).paint("ivoryDark")
    for x in (-0.095, 0.095):
        if v == 0:
            m.box(0.1, 0.03, 0.05).at(x, 0.1, 0.18).paint("coralDark")
        else:
            m.box(0.11, 0.09, 0.05).at(x, 0.08, 0.18).paint("sunGold").use("flame")
        # Long ears, with moss of coral.
        m.box(0.05, 0.2, 0.09).at(x * 2.25, -0.03, 0).paint("ivoryDark")
    m.ball(0.06).at(-0.13, 0.2, 0.1).paint("coralPink")


# Prizes of quests (task 3.1).


@bobber("folded-fish")
def folded_fish(m, v):
    # Pip's: a paper fish, folded from a page of a drawing book.
    with m.group() as fish:
        m.prism(0.2, 0.24, 0.42).at(0, -0.04, 0).paint("paintWhite")
        m.pyramid(0.2, 0.22, 0.24).tilt(x=90).at(0, 0.04, 0.2).paint("ivoryLight")
        m.pyramid(0.08, 0.26, 0.3).tilt(x=-90).at(0, 0.06, -0.38).paint("clothMustard")
        for x in (-0.08, 0.08):
            m.box(0.04, 0.05, 0.06).at(x, 0.06, 0.22).paint("eye")
        m.box(0.06, 0.16, 0.18).at(0, 0.14, -0.04).paint("paintBlue")
    fish.tilt(x=-8)


@bobber("big-toe")
def big_toe(m, v):
    # Fig's: a stone toe, nail up, with a daisy painted on it.
    m.lathe([(0.12, -0.14), (0.18, -0.04), (0.19, 0.1), (0.15, 0.24), (0.07, 0.31)], 9).paint("ivory")
    m.box(0.2, 0.17, 0.06).tilt(x=-14).at(0, 0.08, 0.16).paint("blossomLight")
    m.box(0.07, 0.07, 0.05).at(0, 0.13, 0.2).paint("sunGold")
    m.cylinder(0.185, 0.05, 9).at(0, -0.04, 0).paint("ivoryShade")


@bobber("humming-bowl")
def humming_bowl(m, v):
    # Ilo's: a little bronze bowl that rides the water, humming.
    m.lathe([(0.08, -0.12), (0.2, -0.02), (0.25, 0.1), (0.23, 0.13)], 10).paint("bronze")
    m.lathe([(0.25, 0.09), (0.27, 0.13), (0.21, 0.14)], 10).paint("sunGold")
    m.cylinder(0.2, 0.02, 10).at(0, 0.11, 0).paint("sparkAqua").use("flame")
    m.box(0.05, 0.05, 0.3).turn(40).at(0.02, 0.16, 0).paint("plank")
    m.ball(0.06).at(0.12, 0.14, 0.13).paint("canvasRed")
    m.box(0.04, 0.2, 0.04).at(0, 0.13, 0).paint("bronzeDark")


# Mistmere Fen (task 3.3). Three of them have a second version, shown from a bite on.


@model("bobber-lily-frog", "bobbers", variants=2, sits="water")
def lily_frog(m, v):
    # Asleep on its leaf until something happens.
    leaf = []
    for i in range(9):
        a = math.radians(20 + 320 * i / 8)
        leaf.append((0.34 * math.sin(a), 0.34 * math.cos(a)))
    leaf.append((0, 0.05))
    m.land(leaf, 0.02, -0.05).paint("leaves")
    m.ball(0.06, 1).at(-0.23, 0.0, -0.16).paint("blossom")
    m.pyramid(0.09, 0.09, 0.09).at(-0.23, 0.05, -0.16).paint("blossomLight")
    if v == 0:
        m.ball(0.17, 2).scale(1.05, 0.62, 1.15).at(0.02, 0.0, -0.03).paint("palmLeaf")
        for x in (-0.08, 0.12):
            m.ball(0.055, 1).at(x, 0.17, 0.08).paint("palmLeaf")
            m.box(0.07, 0.025, 0.03).at(x, 0.2, 0.125).paint("eye")
        m.box(0.24, 0.05, 0.06).at(0.02, 0.05, 0.155).paint("ivoryLight")
    else:
        # Up on its front legs, wide awake.
        m.ball(0.16, 2).scale(1, 1.25, 0.95).at(0.02, 0.03, -0.05).paint("palmLeaf")
        m.box(0.2, 0.18, 0.05).at(0.02, 0.09, 0.09).paint("ivoryLight")
        for x in (-0.075, 0.115):
            m.ball(0.08, 1).at(x, 0.32, 0.0).paint("palmLeaf")
            m.box(0.08, 0.08, 0.03).at(x, 0.36, 0.07).paint("sparkWhite")
            m.box(0.04, 0.05, 0.03).at(x, 0.37, 0.09).paint("eye")
        for x in (-0.12, 0.16):
            m.box(0.05, 0.17, 0.05).at(x, 0.02, 0.12).paint("leavesLight")
    for x in (-0.15, 0.19):
        m.box(0.09, 0.05, 0.16).turn(-x * 90).at(x, 0.02, 0.0).paint("leavesLight")


@model("bobber-little-roof", "bobbers", variants=2, sits="water")
def little_roof(m, v):
    # Thatch, a ridge and a chimney: whoever lives there is in the kitchen.
    m.box(0.4, 0.1, 0.3).at(0, -0.12, 0).paint("bogWood")
    m.prism(0.46, 0.27, 0.42).at(0, -0.02, 0).paint("thatch")
    m.box(0.09, 0.05, 0.45).at(0, 0.225, 0).paint("rope")
    for z in (-0.13, 0.13):
        for side in (-1, 1):
            m.box(0.03, 0.24, 0.04).tilt(z=side * 42).at(side * 0.2, 0.0, z).paint("thatchWet")
    m.box(0.11, 0.22, 0.11).at(0.09, 0.13, -0.1).paint("kilnBrick")
    m.box(0.14, 0.04, 0.14).at(0.09, 0.34, -0.1).paint("fenStoneTop")
    # A round window under the gable, lit when somebody is up.
    m.box(0.11, 0.11, 0.04).at(0, 0.03, 0.2).paint("windowLit" if v else "ghostCloth").use(
        "flame" if v else "solid"
    )
    if v:
        for x, y, r in ((0.1, 0.43, 0.06), (0.05, 0.53, 0.075), (0.13, 0.65, 0.06)):
            m.ball(r, 1).at(x, y - r, -0.1).paint("moonWhite")


@bobber("chipped-mask")
def chipped_mask(m, v):
    # A face of porcelain afloat on its back, a piece gone from its brow, its cheek mended in gold.
    def oval(share, y):
        ring = []
        for i in range(12):
            a = math.tau * (i + 0.5) / 12
            chip = 0.62 if i == 7 else 1
            ring.append((0.24 * share * chip * math.sin(a), y, 0.31 * share * chip * math.cos(a)))
        return ring

    with m.group() as mask:
        m.loft([oval(0.6, -0.08), oval(1, 0.0), oval(0.82, 0.08)]).paint("sparkWhite")
        m.box(0.05, 0.05, 0.12).at(0, 0.07, 0.0).paint("ivoryDark")
        for x in (-0.095, 0.095):
            m.box(0.1, 0.03, 0.07).at(x, 0.065, -0.06).paint("eye")
        m.box(0.08, 0.03, 0.05).at(0, 0.065, 0.15).paint("canvasRed")
        m.box(0.05, 0.03, 0.1).at(-0.1, 0.065, 0.06).paint("paintBlue")
        for x, z, turn in ((0.12, 0.05, 25), (0.09, 0.14, -35), (0.12, 0.21, 20)):
            m.box(0.045, 0.03, 0.11).turn(turn).at(x, 0.065, z).paint("sunGold")
    mask.tilt(x=30).at(0, 0.07, 0)


@bobber("pickled-wisp")
def pickled_wisp(m, v):
    # A jam jar with a cloth lid, and in it a marsh light, brightest in the middle.
    m.cylinder(0.17, 0.05, 8).at(0, -0.11, 0).paint("fenStone")
    m.cylinder(0.15, 0.1, 8).at(0, -0.06, 0).paint("poolTurquoise").use("flame")
    m.cylinder(0.155, 0.16, 8).at(0, 0.04, 0).paint("sparkWhite").use("flame")
    m.cylinder(0.15, 0.08, 8, top=0.12).at(0, 0.2, 0).paint("poolMint").use("flame")
    for i in range(4):
        a = math.tau * (i + 0.5) / 4
        m.box(0.045, 0.32, 0.045).turn(math.degrees(a)).at(
            0.155 * math.sin(a), -0.08, 0.155 * math.cos(a)
        ).paint("poolDeep")
    m.cylinder(0.125, 0.05, 8).at(0, 0.27, 0).paint("rope")
    m.lathe([(0.15, 0.31), (0.12, 0.35), (0.04, 0.37)], 8).paint("clothPurple")
    m.light(0, 0.12, 0)


@model("bobber-swallowed-bell", "bobbers", variants=2, sits="water")
def swallowed_bell(m, v):
    # Bourdon's own, hardly bigger than a cup. On its side, until something rings it.
    with m.group() as bell:
        m.lathe([(0.24, 0.0), (0.21, 0.06), (0.16, 0.2), (0.14, 0.3), (0.06, 0.37)], 9).paint(
            "bronze"
        )
        m.lathe([(0.25, -0.02), (0.255, 0.03), (0.22, 0.06)], 9).paint("sunGold")
        m.lathe([(0.175, 0.17), (0.17, 0.21), (0.155, 0.22)], 9).paint("sunGold")
        m.cylinder(0.2, 0.015, 9).at(0, -0.03, 0).paint("bronzeDark")
        m.ball(0.06, 1).at(0, -0.09, 0.02).paint("sunGold")
        m.box(0.11, 0.08, 0.04).at(0, 0.36, 0).paint("sunGold")
        # A face that has not forgiven anybody.
        for x in (-0.07, 0.07):
            m.box(0.055, 0.035, 0.05).at(x, 0.24, 0.13).paint("eye")
        m.box(0.09, 0.03, 0.05).at(0, 0.12, 0.17).paint("eye")
    if v == 0:
        bell.tilt(x=38, z=74).turn(-18).at(0.16, 0.06, 0.02)
        m.ball(0.12, 1).scale(1.5, 0.35, 1).at(-0.02, -0.08, 0.1).paint("fenMoss")
    else:
        bell.at(0, 0.02, 0)
        m.cylinder(0.25, 0.04, 9).at(0, -0.07, 0).paint("fenMoss")


@bobber("reed-whistle")
def reed_whistle(m, v):
    # Cut for whoever is nosy enough: a reed with a mouth and four holes, afloat on end.
    m.lathe([(0.07, -0.14), (0.1, -0.06), (0.1, 0.04)], 7).paint("fenDeck")
    m.cylinder(0.085, 0.42, 7).at(0, 0.02, 0).paint("reedStem")
    for y in (0.1, 0.28):
        m.cylinder(0.1, 0.035, 7).at(0, y, 0).paint("thatch")
    for i in range(4):
        m.box(0.04, 0.03, 0.03).at(0, 0.15 + i * 0.045 + (0.05 if i > 1 else 0), 0.08).paint("eye")
    m.box(0.14, 0.08, 0.09).tilt(z=20).at(0, 0.42, 0.01).paint("woodPale")
    m.box(0.05, 0.03, 0.1).at(0, 0.42, 0.03).paint("eye")
    m.box(0.24, 0.05, 0.05).tilt(z=-28).at(0.12, 0.2, -0.03).paint("canvasRed")
# Made at the workbench (task 3.10).


@bobber("glass-float")
def glass_float(m, v):
    # Sea-green glass in a net of twine, like those that drift in from nowhere.
    m.ball(0.2, 2).at(0, -0.16, 0).paint("poolMint")
    m.box(0.07, 0.07, 0.04).at(-0.08, 0.12, 0.13).paint("sparkWhite")
    for turn in (0, 60, 120):
        m.lathe([(0.205, -0.015), (0.215, 0), (0.205, 0.015)], 10).tilt(x=90).turn(turn).at(
            0, 0.04, 0
        ).paint("rope")
    m.lathe([(0.205, 0.02), (0.22, 0.04), (0.205, 0.06)], 10).paint("rope")
    m.cylinder(0.05, 0.08, 6).at(0, 0.23, 0).paint("rope")


@bobber("glass-minnow")
def glass_minnow(m, v):
    # A little glass fish with the light still in it, swimming nowhere.
    with m.group() as fish:
        m.ball(0.15, 2).scale(0.72, 0.95, 1.6).at(0, -0.09, 0.02).paint("sparkAqua")
        m.ball(0.07, 2).at(0, 0.07, 0.06).paint("sparkWhite").use("flame")
        for side in (-1, 1):
            m.box(0.05, 0.2, 0.12).tilt(x=side * 38).at(0, 0.0 + side * 0.05, -0.27).paint(
                "poolTurquoise"
            )
            m.box(0.03, 0.07, 0.13).tilt(z=side * 50).at(side * 0.13, 0.0, 0.03).paint("poolTurquoise")
            m.box(0.04, 0.06, 0.06).at(side * 0.085, 0.08, 0.17).paint("eye")
        m.prism(0.05, 0.12, 0.2).at(0, 0.17, 0).paint("poolTurquoise")
    fish.tilt(x=-10).turn(-35)
    m.cylinder(0.03, 0.06, 5).at(0, 0.26, 0).paint("brass")


@bobber("tide-dial")
def tide_dial(m, v):
    # For the weekly cards: a brass face with a wave across it, and a hand that knows the hour.
    with m.group() as dial:
        m.cylinder(0.23, 0.08, 12).tilt(x=90).at(0, 0, -0.04).paint("brass")
        m.cylinder(0.185, 0.1, 12).tilt(x=90).at(0, 0, -0.05).paint("paintWhite")
        for i, y in enumerate((-0.03, 0.01, -0.03, 0.01)):
            m.box(0.085, 0.075, 0.13).at(-0.12 + i * 0.08, y - 0.07, 0).paint("clothTeal")
        m.box(0.045, 0.16, 0.14).tilt(z=-32).at(0, 0, 0).paint("canvasRed")
        m.ball(0.035).at(0, -0.035, 0.05).paint("sunGold")
    dial.tilt(x=-14).at(0, 0.08, 0)
    m.lathe([(0.03, 0.3), (0.06, 0.33), (0.03, 0.37)], 6).paint("brass")


@bobber("paper-lantern")
def paper_lantern(m, v):
    m.cylinder(0.14, 0.06, 8).at(0, -0.06, 0).paint("bogWood")
    rings = [(0.1, 0.02), (0.18, 0.09), (0.21, 0.18), (0.18, 0.27), (0.1, 0.34)]
    m.lathe(rings, 9).paint("lantern").use("lamp")
    for radius, y in rings[1:4]:
        m.lathe([(radius, y - 0.012), (radius + 0.015, y), (radius, y + 0.012)], 9).paint("roof")
    m.cylinder(0.09, 0.05, 8).at(0, 0.33, 0).paint("bogWood")
    m.box(0.05, 0.1, 0.04).at(0, 0.12, 0.2).paint("eye")
    m.light(0, 0.18, 0)


@bobber("little-moon")
def little_moon(m, v):
    m.ball(0.21, 2).at(0, -0.12, 0).paint("moonWhite").use("flame")
    # Three craters, no deeper than paint.
    for turn, lift, size in ((-22, 34, 0.062), (30, 12, 0.05), (4, -4, 0.036)):
        with m.group() as crater:
            m.cylinder(size, 0.02, 7).tilt(x=90).at(0, 0, 0.196).paint("ghostPath")
        crater.tilt(x=-lift).turn(turn).at(0, 0.09, 0)
    # It wears a wisp of cloud.
    m.ball(0.09).scale(1.7, 0.6, 1).at(-0.14, -0.07, 0.13).paint("sparkWhite")
    m.ball(0.08).scale(1.9, 0.6, 1).at(0.1, -0.09, 0.16).paint("sparkWhite")
    m.ball(0.06).scale(1.8, 0.6, 1).at(0.2, -0.06, 0.04).paint("sparkWhite")
