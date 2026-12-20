"""Boats, and the pieces docks are built from. Their origin is at the sea's surface."""

from kit import model

# A rowing boat's shape, stern to bow: where along its length, half its width,
# how deep the keel is and how high the hull's top edge is.
ROWBOAT = (
    (-1.5, 0.42, -0.14, 0.2),
    (-0.7, 0.6, -0.2, 0.2),
    (0.4, 0.6, -0.2, 0.2),
    (1.15, 0.38, -0.14, 0.24),
    (1.7, 0.03, 0.0, 0.3),
)
RIM = 0.18
BOARD = 0.07


@model("rowboat", "boats", variants=3, sits="water")
def rowboat(m, v):
    hull = ("paintBlue", "paintRed", "paintWhite")[v]
    trim = ("paintWhite", "paintWhite", "paintBlue")[v]
    inner = lambda width: max(width - BOARD, 0.005)

    m.loft(
        [[(-w, t, z), (-w * 0.55, b, z), (w * 0.55, b, z), (w, t, z)] for z, w, b, t in ROWBOAT]
    ).paint(hull)
    m.loft(
        [
            [(-inner(w), t, z), (inner(w), t, z), (inner(w), t + 0.04, z), (-inner(w), t + 0.04, z)]
            for z, w, b, t in ROWBOAT
        ]
    ).paint("plankDark")
    for side in (-1, 1):
        m.loft(
            [
                [
                    (side * w, t, z),
                    (side * w, t + RIM, z),
                    (side * inner(w), t + RIM, z),
                    (side * inner(w), t, z),
                ]
                for z, w, b, t in ROWBOAT
            ]
        ).paint(trim)
    stern = ROWBOAT[0]
    m.box(stern[1] * 2, RIM, BOARD).at(0, stern[3], stern[0] + BOARD / 2).paint(trim)
    for z in (-0.55, 0.5):
        m.box(1.1, 0.05, 0.24).at(0, 0.3, z).paint("plank")
    for side in (-1, 1):
        m.cylinder(0.03, 1.5, 5).tilt(x=90).at(side * 0.3, 0.39, -0.7).paint("woodPale")
        m.box(0.14, 0.03, 0.4).at(side * 0.3, 0.375, 0.9).paint("woodPale")


@model("dock-straight", "dock", sits="water")
def dock_straight(m, v):
    # Three metres of walkway, 2.4 m wide, with its deck 0.8 m above the sea.
    for i in range(5):
        m.box(2.4, 0.16, 0.57).at(m.between(-0.04, 0.04), 0.64, -1.2 + i * 0.6).paint(
            m.pick(("plank", "plankDark"))
        )
    for x in (-0.95, 0.95):
        m.box(0.14, 0.16, 3.0).at(x, 0.48, 0).paint("post")
    for x in (-1.1, 1.1):
        m.cylinder(0.18, 2.6, 6, top=0.16).at(x, -1.3, -1.2).paint("post")


@model("dock-end", "dock", sits="water")
def dock_end(m, v):
    # The wide platform at the end of a dock.
    for i in range(6):
        m.box(5.6, 0.16, 0.57).at(m.between(-0.04, 0.04), 0.64, -1.5 + i * 0.6).paint(
            m.pick(("plank", "plankDark"))
        )
    for x in (-2.2, 0, 2.2):
        m.box(0.14, 0.16, 3.6).at(x, 0.48, 0).paint("post")
    for x in (-2.6, 2.6):
        for z in (-1.5, 1.5):
            m.cylinder(0.18, 2.6, 6, top=0.16).at(x, -1.1, z).paint("post")


@model("dock-post", "dock")
def dock_post(m, v):
    # A mooring post, standing on the deck.
    m.cylinder(0.16, 0.9, 6, top=0.14).paint("post")
    m.cylinder(0.19, 0.14, 6).at(0, 0.48, 0).paint("rope")
    m.cylinder(0.17, 0.05, 6).at(0, 0.9, 0).paint("plankDark")
