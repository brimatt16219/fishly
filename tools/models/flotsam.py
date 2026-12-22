"""
What the open sea carries besides fish (task 2.9): the gulls that circle a
shoal, a crate and a bottle afloat, and the chest a map leads to with the mark
over where it lies.

A gull is a body and two wings that the game flaps: each wing's origin is at
its shoulder, and so is the lid's at the chest's hinge. All face +z. At 16
pixels a metre these would be a few pixels at their real sizes, so they are
all larger than life.
"""

from kit import model


@model("flying-gull", "flotsam", sits="joint")
def gull(m, v):
    # Seen from above and in front, against the sea.
    m.loft(
        [
            [(-0.06, -0.03, -0.42), (0.06, -0.03, -0.42), (0.06, 0.04, -0.42), (-0.06, 0.04, -0.42)],
            [(-0.13, -0.1, 0.0), (0.13, -0.1, 0.0), (0.12, 0.1, 0.0), (-0.12, 0.1, 0.0)],
            [(-0.08, -0.05, 0.3), (0.08, -0.05, 0.3), (0.08, 0.09, 0.3), (-0.08, 0.09, 0.3)],
        ]
    ).paint("paintWhite")
    # A fan of a tail.
    m.box(0.26, 0.03, 0.22).at(0, 0.0, -0.5).paint("paintWhite")
    m.ball(0.12, 2).at(0, -0.04, 0.38).paint("paintWhite")
    m.pyramid(0.08, 0.16, 0.08).tilt(x=90).at(0, 0.06, 0.48).paint("windowLit")


def wing(m, side):
    # The inner half rises from the shoulder and the outer half droops: a gull's bend.
    def slab(x0, y0, z0, w0, x1, y1, z1, w1, paint):
        ring = lambda x, y, z, w: [
            (x * side, y, z - w), (x * side, y, z + w), (x * side, y + 0.05, z + w), (x * side, y + 0.05, z - w)
        ]
        rings = [ring(x0, y0, z0, w0), ring(x1, y1, z1, w1)]
        m.loft(rings if side > 0 else rings[::-1]).paint(paint)

    slab(0.0, 0.0, 0.05, 0.17, 0.5, 0.1, 0.12, 0.15, "rockLight")
    slab(0.5, 0.1, 0.12, 0.15, 0.92, 0.05, -0.02, 0.09, "rockLight")
    slab(0.92, 0.05, -0.02, 0.09, 1.14, 0.0, -0.16, 0.03, "eye")


@model("flying-gull-wing-right", "flotsam", sits="joint")
def gull_wing_right(m, v):
    wing(m, 1)


@model("flying-gull-wing-left", "flotsam", sits="joint")
def gull_wing_left(m, v):
    wing(m, -1)


@model("flotsam-crate", "flotsam", sits="water")
def flotsam_crate(m, v):
    with m.group() as crate:
        m.box(0.86, 0.72, 0.86).at(0, 0.02, 0).paint("crate")
        for y in (0.0, 0.66):
            for z in (-0.42, 0.42):
                m.box(0.94, 0.12, 0.1).at(0, y, z).paint("crateDark")
            for x in (-0.42, 0.42):
                m.box(0.1, 0.12, 0.94).at(x, y, 0).paint("crateDark")
        for x in (-0.42, 0.42):
            for z in (-0.42, 0.42):
                m.box(0.12, 0.74, 0.12).at(x, 0.02, z).paint("crateDark")
        # The lid's boards, and a red rag tied on so that it shows on the water.
        m.box(0.09, 0.02, 0.76).at(-0.13, 0.74, 0).paint("crateDark")
        m.box(0.09, 0.02, 0.76).at(0.15, 0.74, 0).paint("crateDark")
        m.box(0.98, 0.1, 0.16).at(0, 0.72, 0.1).paint("rope")
        m.box(0.98, 0.7, 0.05).at(0, 0.06, 0.45).scale(0.16, 1, 1).paint("rope")
        m.box(0.3, 0.05, 0.2).turn(25).at(0.28, 0.82, 0.12).paint("canvasRed")
    crate.tilt(x=9, z=-12).at(0, -0.34, 0)


@model("flotsam-bottle", "flotsam", sits="water")
def flotsam_bottle(m, v):
    with m.group() as bottle:
        m.cylinder(0.2, 0.5, 8).at(0, 0, 0).paint("leavesLight")
        m.lathe([(0.2, 0.5), (0.17, 0.6), (0.085, 0.7), (0.08, 0.86)], 8).paint("leavesLight")
        m.cylinder(0.105, 0.05, 8).at(0, 0.82, 0).paint("leaves")
        m.cylinder(0.07, 0.1, 6).at(0, 0.86, 0).paint("woodPale")
        # The rolled map shows through the glass.
        m.cylinder(0.212, 0.32, 8).at(0, 0.1, 0).paint("canvas")
        m.cylinder(0.22, 0.05, 8).at(0, 0.235, 0).paint("canvasRed")
    # It rides neck up.
    bottle.scale(1.35).tilt(x=52).at(0, -0.12, -0.4)


WIDE, DEEP, TALL = 1.2, 0.8, 0.5


@model("chest", "flotsam")
def chest(m, v):
    m.box(WIDE, TALL, DEEP).paint("plank")
    m.box(WIDE + 0.06, 0.08, DEEP + 0.06).paint("plankDark")
    for x in (-0.42, 0.42):
        m.box(0.12, TALL + 0.01, DEEP + 0.08).at(x, 0, 0).paint("brass")
    # What is in it, seen once the lid is up.
    m.box(WIDE - 0.14, 0.05, DEEP - 0.14).at(0, TALL - 0.02, 0).paint("brass")
    for x, z, size, paint in (
        (-0.28, 0.08, 0.17, "windowLit"),
        (0.02, -0.06, 0.2, "windowLit"),
        (0.3, 0.06, 0.16, "windowLit"),
        (-0.1, 0.18, 0.11, "canvasRed"),
        (0.2, -0.2, 0.11, "sparkAqua"),
    ):
        m.ball(size).scale(1, 0.6, 1).at(x, TALL - 0.08, z).paint(paint)


@model("chest-lid", "flotsam", sits="joint")
def chest_lid(m, v):
    # Hinged along the back of the chest's top: it reaches forward from its origin.
    def arch(x):
        return [
            (x, 0.0, 0.0), (x, 0.17, 0.05), (x, 0.28, 0.24),
            (x, 0.28, DEEP - 0.24), (x, 0.17, DEEP - 0.05), (x, 0.0, DEEP),
        ]

    def bow(x, wide, out):
        def ring(at):
            return [(at, y * out, (z - DEEP / 2) * out + DEEP / 2) for _, y, z in arch(0)]

        return m.loft([ring(x + wide / 2), ring(x - wide / 2)])

    bow(0, WIDE, 1.0).paint("plank")
    for x in (-0.42, 0.42):
        bow(x, 0.12, 1.08).paint("brass")
    m.box(0.2, 0.2, 0.08).at(0, -0.12, DEEP + 0.03).paint("windowLit")
    m.box(0.06, 0.08, 0.02).at(0, -0.06, DEEP + 0.08).paint("eye")


@model("dig-mark", "flotsam")
def dig_mark(m, v):
    # Turned sand with two old boards crossed over it.
    m.lathe([(0.95, -0.1), (0.7, 0.07), (0.3, 0.12)], 9).scale(1, 1, 0.85).paint("sand")
    for turn, up in ((42, 0.07), (-46, 0.12)):
        m.box(0.26, 0.07, 1.55).turn(turn).at(0, up, 0).paint("canvasRed")
