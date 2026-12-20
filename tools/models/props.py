"""Things that stand about on docks and in villages."""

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
