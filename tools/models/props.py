"""Things that stand about on docks and in villages."""

import math

from kit import model


@model("barrel", "props")
def barrel(m, v):
    m.lathe([(0.34, 0), (0.43, 0.32), (0.43, 0.68), (0.34, 1.0)], 8).paint("barrel")
    m.cylinder(0.44, 0.08, 8).at(0, 0.24, 0).paint("iron")
    m.cylinder(0.45, 0.08, 8).at(0, 0.66, 0).paint("iron")
    m.cylinder(0.28, 0.02, 8).at(0, 1.0, 0).paint("plankDark")


@model("crate", "props", variants=2)
def crate(m, v):
    size = (0.9, 0.7)[v]
    post = 0.1
    m.box(size - 0.06, size - 0.04, size - 0.06).paint("crate")
    for x in (-1, 1):
        for z in (-1, 1):
            m.box(post, size, post).at(x * (size - post) / 2, 0, z * (size - post) / 2).paint(
                "crateDark"
            )
    m.box(size, 0.06, size).at(0, size - 0.06, 0).paint("crateDark")
    m.box(size - 0.2, 0.02, size - 0.2).at(0, size, 0).paint("crate")


@model("fish-crate", "props")
def fish_crate(m, v):
    width, height, depth = 0.95, 0.4, 0.65
    m.box(width, 0.06, depth).paint("crateDark")
    for z in (-1, 1):
        m.box(width, height, 0.07).at(0, 0, z * (depth - 0.07) / 2).paint("crate")
    for x in (-1, 1):
        m.box(0.07, height, depth).at(x * (width - 0.07) / 2, 0, 0).paint("crate")
    m.box(width - 0.14, 0.05, depth - 0.14).at(0, height - 0.14, 0).paint("ice")
    for i in range(4):
        m.ball(0.1).scale(2.4, 0.6, 1.0).at(
            -0.27 + i * 0.18, height - 0.11, m.between(-0.08, 0.08)
        ).turn(m.between(60, 120)).paint(m.pick(("fishSilver", "fishBlue")))


@model("bucket", "props")
def bucket(m, v):
    m.lathe([(0.15, 0), (0.2, 0.32)], 8).paint("plank")
    m.cylinder(0.2, 0.06, 8).at(0, 0.2, 0).paint("iron")
    m.cylinder(0.16, 0.015, 8).at(0, 0.32, 0).paint("window")
    for x in (-1, 1):
        m.box(0.03, 0.16, 0.03).at(x * 0.19, 0.28, 0).paint("iron")
    m.box(0.41, 0.03, 0.03).at(0, 0.44, 0).paint("iron")


@model("lantern-post", "props")
def lantern_post(m, v):
    m.cylinder(0.16, 0.12, 6).paint("rockDark")
    m.cylinder(0.09, 2.5, 6, top=0.07).paint("post")
    m.box(0.42, 0.05, 0.42).at(0, 2.46, 0).paint("iron")
    m.box(0.34, 0.42, 0.34).at(0, 2.51, 0).paint("lantern").use("lamp")
    m.pyramid(0.48, 0.2, 0.48).at(0, 2.93, 0).paint("iron")
    m.light(0, 2.7, 0)


@model("lantern-line", "props")
def lantern_line(m, v):
    # Two posts four metres apart with a sagging rope of lanterns between them.
    reach, high, sag = 2.0, 2.9, 0.5
    for x in (-reach, reach):
        m.cylinder(0.14, 0.1, 6).at(x, 0, 0).paint("rockDark")
        m.cylinder(0.08, high, 6, top=0.06).at(x, 0, 0).paint("post")
    steps = 6
    spots = []
    for i in range(steps + 1):
        x = -reach + 2 * reach * i / steps
        spots.append((x, high - 0.08 - sag * (1 - (x / reach) ** 2)))
    half = 0.035
    m.loft(
        [
            [(x, y - half, -half), (x, y + half, -half), (x, y + half, half), (x, y - half, half)]
            for x, y in spots
        ]
    ).paint("rope")
    for x, y in spots[1:-1]:
        m.box(0.24, 0.05, 0.24).at(x, y - 0.09, 0).paint("iron")
        m.box(0.2, 0.26, 0.2).at(x, y - 0.35, 0).paint("lantern").use("lamp")
    m.light(0, high - sag - 0.3, 0)


@model("crab-trap", "props", variants=2)
def crab_trap(m, v):
    def trap(y, turn):
        with m.group() as whole:
            m.box(0.8, 0.42, 0.55).at(0, 0.02, 0).paint("net")
            m.box(0.86, 0.05, 0.61).paint("plankDark")
            m.box(0.86, 0.05, 0.61).at(0, 0.42, 0).paint("plankDark")
            for x in (-0.4, 0.4):
                for z in (-0.27, 0.27):
                    m.box(0.06, 0.42, 0.06).at(x, 0.02, z).paint("plankDark")
        whole.at(0, y, 0).turn(turn)

    trap(0, 0)
    if v == 1:
        trap(0.47, 24)
        m.cylinder(0.16, 0.07, 6).at(0.1, 0.94, 0).paint("rope")


@model("stone-steps", "props")
def stone_steps(m, v):
    # Four steps up, 0.7 m in all. They climb away from the viewer, towards -z.
    rise, tread, width = 0.175, 0.36, 1.7
    for i in range(4):
        m.box(width, rise * (i + 1), tread).at(0, 0, -tread * (i + 0.5)).paint(
            "rockLight" if i % 2 == 0 else "rock"
        )
    for x in (-1, 1):
        m.box(0.2, rise * 4 + 0.12, tread * 4).at(x * (width / 2 + 0.1), 0, -tread * 2).paint(
            "rockDark"
        )


@model("flagstone", "props", variants=3)
def flagstone(m, v):
    # Flat paving stones, for paths.
    count = (1, 2, 3)[v]
    for i in range(count):
        radius = (0.55, 0.4, 0.32)[v] * m.between(0.85, 1.15)
        angle = i / count * 360 + m.between(0, 90)
        away = 0 if count == 1 else radius * 1.15
        m.cylinder(radius, 0.05, m.pick((5, 6, 7))).scale(
            m.between(0.9, 1.3), 1, m.between(0.8, 1.1)
        ).turn(m.between(0, 360)).at(
            math.cos(math.radians(angle)) * away, 0, math.sin(math.radians(angle)) * away
        ).paint(m.pick(("rockLight", "rock")))


@model("gull", "props")
def gull(m, v):
    m.ball(0.13).scale(1.0, 0.85, 1.7).paint("paintWhite")
    m.ball(0.075).at(0, 0.18, 0.17).paint("paintWhite")
    m.box(0.045, 0.04, 0.1).at(0, 0.23, 0.26).paint("lantern")
    for x in (-1, 1):
        m.box(0.04, 0.1, 0.3).at(x * 0.12, 0.07, -0.06).paint("rockLight")
    m.box(0.12, 0.03, 0.14).at(0, 0.1, -0.27).paint("rockDark")


@model("signpost", "props")
def signpost(m, v):
    m.cylinder(0.07, 1.55, 6).paint("post")
    m.box(1.0, 0.46, 0.07).at(0, 0.98, 0.07).paint("woodPale")
    m.box(0.66, 0.06, 0.02).at(0, 1.26, 0.11).paint("post")
    m.box(0.5, 0.06, 0.02).at(-0.08, 1.12, 0.11).paint("post")


@model("bench", "props")
def bench(m, v):
    m.box(1.5, 0.08, 0.45).at(0, 0.42, 0).paint("plank")
    m.box(1.5, 0.28, 0.07).at(0, 0.66, -0.2).paint("plank")
    for x in (-0.6, 0.6):
        m.box(0.1, 0.42, 0.4).at(x, 0, 0).paint("post")
        m.box(0.08, 0.5, 0.07).at(x, 0.48, -0.2).paint("post")


@model("fence", "props")
def fence(m, v):
    # Two metres long, so sections join end to end.
    for x in (-1, 1):
        m.cylinder(0.08, 1.05, 6, top=0.07).at(x, 0, 0).paint("post")
    for y in (0.42, 0.78):
        m.box(2.0, 0.09, 0.06).at(0, y, 0).paint("plank")


@model("net-rack", "props")
def net_rack(m, v):
    for x in (-0.95, 0.95):
        m.cylinder(0.05, 1.75, 5).tilt(x=14).at(x, 0, -0.42).paint("post")
        m.cylinder(0.05, 1.75, 5).tilt(x=-14).at(x, 0, 0.42).paint("post")
    m.cylinder(0.05, 2.2, 5).tilt(z=90).at(1.1, 1.66, 0).paint("post")
    m.box(1.7, 1.05, 0.03).at(0, 0.56, 0.06).tilt(x=-7).paint("net")
    for i in range(5):
        m.ball(0.07).at(-0.72 + i * 0.36, 0.5, 0.06).paint("paintRed")


@model("anchor", "props")
def anchor(m, v):
    with m.group() as whole:
        m.box(0.1, 1.15, 0.1).at(0, 0.1, 0).paint("iron")
        m.box(0.62, 0.08, 0.08).at(0, 1.05, 0).paint("iron")
        m.cylinder(0.13, 0.06, 8).tilt(x=90).at(0, 1.38, -0.03).paint("iron")
        for side in (-1, 1):
            m.box(0.1, 0.55, 0.1).tilt(z=side * 58).at(0, 0.1, 0).paint("iron")
            m.pyramid(0.2, 0.22, 0.12).tilt(z=side * 20).at(-side * 0.47, 0.36, 0).paint("iron")
    whole.tilt(x=-16).at(0, -0.045, 0.2)


@model("rope-coil", "props")
def rope_coil(m, v):
    m.cylinder(0.34, 0.09, 8).paint("rope")
    m.cylinder(0.31, 0.09, 8).at(0.02, 0.09, 0.01).paint("rope")
    m.cylinder(0.27, 0.09, 8).at(-0.01, 0.18, 0.02).paint("rope")
    m.cylinder(0.14, 0.02, 8).at(0, 0.27, 0.01).paint("plankDark")
    m.box(0.07, 0.06, 0.3).at(0.33, 0, 0.2).turn(25).paint("rope")


@model("fish-stall", "props")
def fish_stall(m, v):
    # The counter faces +z.
    for x in (-1.15, 1.15):
        m.cylinder(0.07, 2.35, 6).at(x, 0, -0.55).paint("post")
        m.cylinder(0.07, 2.0, 6).at(x, 0, 0.75).paint("post")
    m.box(2.3, 0.85, 0.6).at(0, 0, 0.3).paint("plank")
    m.box(2.5, 0.07, 0.78).at(0, 0.85, 0.3).paint("woodPale")
    for i in range(5):
        m.box(0.5, 0.05, 1.75).tilt(x=14).at(-1.0 + i * 0.5, 2.18, 0.1).paint(
            "canvasRed" if i % 2 == 0 else "canvas"
        )
    m.box(0.7, 0.14, 0.45).at(-0.6, 0.92, 0.3).paint("ice")
    for i in range(3):
        m.ball(0.1).scale(2.4, 0.6, 1.0).at(-0.82 + i * 0.22, 1.0, 0.3).turn(80).paint(
            "fishSilver" if i != 1 else "fishBlue"
        )
    m.box(0.5, 0.3, 0.4).at(0.6, 0.92, 0.3).paint("crate")


@model("buoy", "props", sits="water")
def buoy(m, v):
    with m.group() as whole:
        m.lathe([(0.0, -0.5), (0.3, -0.2), (0.36, 0.08), (0.3, 0.4)], 8).paint("paintRed")
        m.cylinder(0.37, 0.12, 8).at(0, 0.04, 0).paint("paintWhite")
        m.cylinder(0.04, 0.7, 5).at(0, 0.4, 0).paint("iron")
        m.ball(0.1).at(0, 1.06, 0).paint("lantern").use("lamp")
    whole.tilt(x=6, z=4)


@model("wardrobe", "props")
def wardrobe(m, v):
    """Where players change their clothes: a tall cabinet with a hat on a peg."""
    width, height, depth = 1.1, 1.9, 0.6
    for x in (-1, 1):
        for z in (-1, 1):
            m.box(0.1, 0.12, 0.1).at(x * (width / 2 - 0.08), 0, z * (depth / 2 - 0.08)).paint(
                "post"
            )
    m.box(width, height - 0.12, depth).at(0, 0.12, 0).paint("plank")
    m.box(width + 0.12, 0.1, depth + 0.1).at(0, height, 0).paint("plankDark")
    m.box(width - 0.3, 0.14, 0.06).at(0, height + 0.1, 0).paint("plankDark")
    for x in (-1, 1):
        m.box(width / 2 - 0.07, height - 0.34, 0.04).at(x * width / 4, 0.24, depth / 2).paint(
            "plankDark"
        )
        m.box(0.05, 0.16, 0.04).at(x * 0.07, 0.95, depth / 2 + 0.03).paint("iron")
    # A shirt painted on the sign above the doors says what it is for.
    m.box(0.26, 0.1, 0.02).at(0, height + 0.12, 0.04).paint("canvasBlue")
    # A peg on the side, with a straw hat hanging on it.
    m.box(0.04, 0.04, 0.16).turn(90).at(width / 2 + 0.06, 1.45, 0).paint("post")
    m.cylinder(0.26, 0.04, 8).tilt(z=80).at(width / 2 + 0.1, 1.2, 0).paint("rope")
    m.cylinder(0.13, 0.12, 8).tilt(z=80).at(width / 2 + 0.12, 1.2, 0).paint("rope")


@model("market-stall", "props", variants=2)
def market_stall(m, v):
    """A trestle under a striped awning, its counter facing +z."""
    stripe = ("canvasRed", "canvasBlue")[v]
    for x in (-1.0, 1.0):
        for z in (-0.6, 0.6):
            m.cylinder(0.06, 2.2 if z < 0 else 1.9, 6).at(x, 0, z).paint("post")
    m.box(2.2, 0.08, 1.2).at(0, 0.8, 0.1).paint("woodPale")
    for x in (-0.9, 0.9):
        m.box(0.08, 0.8, 1.0).at(x, 0, 0.1).paint("plankDark")
    for i in range(4):
        m.box(0.56, 0.05, 1.6).tilt(x=12).at(-0.84 + i * 0.56, 2.05, 0.05).paint(
            stripe if i % 2 == 0 else "canvas"
        )
    goods = (("crate", "fishSilver"), ("barrel", "leavesLight"))[v]
    m.box(0.5, 0.25, 0.4).at(-0.5, 0.88, 0.2).paint(goods[0])
    for i in range(3):
        m.ball(0.09).at(0.3 + i * 0.2, 0.96, 0.25).paint(goods[1])


@model("cobbles", "props", variants=3)
def cobbles(m, v):
    """A square of paving, 3 m a side, for the market square."""
    m.box(3.0, 0.04, 3.0).paint("rockDark")
    for i in range(4):
        for j in range(4):
            if m.between(0, 1) < 0.15:
                continue
            m.box(0.66, 0.05, 0.66).turn(m.between(-6, 6)).at(
                -1.12 + i * 0.75, 0.03, -1.12 + j * 0.75
            ).paint(m.pick(("rockLight", "rock", "rockLight")))


@model("cliff-stairs", "props")
def cliff_stairs(m, v):
    """Eight steps up, 1.4 m in all, for the cliffs. They climb towards -z."""
    rise, tread, width = 0.175, 0.36, 1.9
    for i in range(8):
        m.box(width, rise * (i + 1), tread).at(0, 0, -tread * (i + 0.5)).paint(
            "rockLight" if i % 2 == 0 else "rock"
        )
    for x in (-1, 1):
        m.box(0.24, rise * 8 + 0.14, tread * 8).at(
            x * (width / 2 + 0.12), 0, -tread * 4
        ).paint("rockDark")


@model("footbridge", "props", sits="water")
def footbridge(m, v):
    """
    Planks over the stream, 9 m long along z, with a rail each side. Its
    origin is at the water, like the dock's, and its deck 0.8 m above it.
    """
    length, width = 9.0, 1.8
    for z in (-4.2, -1.4, 1.4, 4.2):
        for x in (-0.8, 0.8):
            m.box(0.16, 2.55, 0.16).at(x, -1.0, z).paint("post")
    m.box(width, 0.12, length).at(0, 0.68, 0).paint("plank")
    for i in range(9):
        m.box(width + 0.04, 0.03, 0.06).at(0, 0.8, -4.2 + i * 1.05).paint("plankDark")
    for x in (-0.86, 0.86):
        m.box(0.08, 0.07, length).at(x, 1.5, 0).paint("plank")


@model("washing-line", "props")
def washing_line(m, v):
    """A line between two posts, 3 m apart along x, with washing on it."""
    for x in (-1.5, 1.5):
        m.cylinder(0.05, 1.9, 5).at(x, 0, 0).paint("post")
    m.box(3.0, 0.02, 0.02).at(0, 1.82, 0).paint("rope")
    for i, (x, colour) in enumerate(
        ((-1.0, "paintWhite"), (-0.45, "canvasBlue"), (0.15, "canvasRed"), (0.75, "canvas"))
    ):
        m.box(0.4, 0.5 - 0.06 * (i % 2), 0.03).at(x, 1.32 + 0.06 * (i % 2), 0).paint(colour)


@model("stone-wall", "props")
def stone_wall(m, v):
    """A low garden wall, 3 m long, so pieces join end to end."""
    m.box(3.0, 0.55, 0.45).paint("rock")
    for i in range(5):
        m.box(0.62, 0.14, 0.5).at(-1.2 + i * 0.6, 0.55, 0).paint(
            "rockLight" if i % 2 == 0 else "rockDark"
        )


@model("notice-board", "props")
def notice_board(m, v):
    """A board under a little roof, with notices pinned to it, facing +z."""
    for x in (-0.95, 0.95):
        m.cylinder(0.08, 2.4, 6).at(x, 0, 0).paint("post")
    m.box(2.1, 1.25, 0.1).at(0, 0.85, 0).paint("plankDark")
    m.box(2.25, 0.08, 0.16).at(0, 0.8, 0.02).paint("woodPale")
    m.prism(2.5, 0.45, 0.7).at(0, 2.35, 0).turn(90).paint("roofBlue")
    for x, y, w, h, colour in (
        (-0.6, 1.25, 0.5, 0.6, "paintWhite"),
        (0.05, 1.45, 0.45, 0.5, "canvas"),
        (0.6, 1.15, 0.5, 0.65, "paintWhite"),
        (0.0, 0.95, 0.4, 0.35, "canvasRed"),
    ):
        m.box(w, h, 0.03).at(x, y, 0.06).paint(colour)
        m.box(0.06, 0.06, 0.03).at(x, y + h - 0.08, 0.09).paint("paintRed")


@model("workbench", "props")
def workbench(m, v):
    # Anybody's: a plank table on two trestles, a vice at one end, rope and a
    # saw at the other, shavings under it and a lantern that burns at night.
    for x in (-0.68, 0.68):
        for z in (-0.24, 0.24):
            m.box(0.09, 0.78, 0.09).tilt(x=-9 if z > 0 else 9).at(x, 0, z * 1.35).paint("post")
        m.box(0.08, 0.08, 0.6).at(x, 0.36, 0).paint("post")
    m.box(1.4, 0.07, 0.08).at(0, 0.36, 0).paint("post")
    for i, z in enumerate((-0.23, 0, 0.23)):
        m.box(1.8, 0.1, 0.22).at((i % 2) * 0.03, 0.76, z).paint("plank" if i % 2 else "crate")
    # The vice.
    m.box(0.22, 0.16, 0.12).at(-0.72, 0.86, 0.2).paint("iron")
    m.box(0.22, 0.2, 0.08).at(-0.72, 0.8, 0.4).paint("iron")
    m.box(0.36, 0.04, 0.04).at(-0.72, 0.88, 0.5).paint("brass")
    # Something half made, held in it.
    m.cylinder(0.04, 0.7, 5).tilt(z=78).at(-0.36, 0.98, 0.3).paint("woodPale")
    # A coil of rope, and a saw.
    m.lathe([(0.1, 0), (0.17, 0.03), (0.17, 0.09), (0.09, 0.11)], 8).at(0.62, 0.86, 0.14).paint("rope")
    m.box(0.5, 0.03, 0.13).turn(18).at(0.24, 0.86, 0.06).paint("fishSilver")
    m.box(0.14, 0.06, 0.18).turn(18).at(-0.05, 0.86, 0.15).paint("canvasRed")
    # The lantern on its hook.
    m.box(0.07, 1.62, 0.07).at(0.82, 0, -0.34).paint("post")
    m.box(0.3, 0.06, 0.06).at(0.7, 1.56, -0.34).paint("iron")
    m.pyramid(0.24, 0.1, 0.24).at(0.58, 1.44, -0.34).paint("iron")
    m.box(0.17, 0.2, 0.17).at(0.58, 1.25, -0.34).paint("lantern").use("lamp")
    m.box(0.21, 0.04, 0.21).at(0.58, 1.22, -0.34).paint("iron")
    m.light(0.58, 1.35, -0.34)
    for x, z, turn in ((-0.3, 0.42, 20), (0.05, 0.5, 70), (0.3, 0.36, -30), (-0.1, 0.3, 110)):
        m.box(0.15, 0.03, 0.06).turn(turn).at(x, 0, z).paint("woodPale")
