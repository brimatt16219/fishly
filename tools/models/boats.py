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


# A fishing boat's shape, stern to bow, in the same terms as the rowing boat.
FISHING_BOAT = (
    (-2.6, 0.72, -0.2, 0.52),
    (-1.5, 0.98, -0.34, 0.48),
    (0.6, 0.98, -0.34, 0.48),
    (2.0, 0.62, -0.24, 0.6),
    (3.0, 0.04, 0.0, 0.8),
)


@model("fishing-boat", "boats", sits="water")
def fishing_boat(m, v):
    rim, board = 0.2, 0.09
    inner = lambda width: max(width - board, 0.005)
    m.loft(
        [[(-w, t, z), (-w * 0.5, b, z), (w * 0.5, b, z), (w, t, z)] for z, w, b, t in FISHING_BOAT]
    ).paint("paintWhite")
    # The deck.
    m.loft(
        [
            [(-inner(w), t, z), (inner(w), t, z), (inner(w), t + 0.05, z), (-inner(w), t + 0.05, z)]
            for z, w, b, t in FISHING_BOAT
        ]
    ).paint("plank")
    for side in (-1, 1):
        m.loft(
            [
                [
                    (side * w, t, z),
                    (side * w, t + rim, z),
                    (side * inner(w), t + rim, z),
                    (side * inner(w), t, z),
                ]
                for z, w, b, t in FISHING_BOAT
            ]
        ).paint("paintRed")
    stern = FISHING_BOAT[0]
    m.box(stern[1] * 2, rim, board).at(0, stern[3], stern[0] + board / 2).paint("paintRed")

    # A small cabin at the stern, with windows that light up.
    m.box(1.2, 1.0, 1.1).at(0, 0.5, -1.55).paint("wall")
    m.box(1.44, 0.08, 1.34).at(0, 1.5, -1.55).paint("roofBlue")
    m.box(0.7, 0.4, 0.06).at(0, 0.95, -0.98).paint("window").use("window")
    for x in (-1, 1):
        m.box(0.06, 0.36, 0.5).at(x * 0.6, 0.98, -1.55).paint("window").use("window")

    # Mast, boom and a furled sail.
    m.cylinder(0.08, 3.5, 6, top=0.05).at(0, 0.5, 0.75).paint("post")
    m.cylinder(0.05, 2.3, 5).tilt(x=90).at(0, 1.5, -0.55).paint("post")
    m.box(0.24, 0.22, 2.0).at(0, 1.55, 0.6).paint("canvas")
    for z in (-0.1, 0.6, 1.3):
        m.box(0.28, 0.26, 0.07).at(0, 1.53, z).paint("rope")
    m.box(0.05, 0.3, 0.5).at(0, 3.6, 0.5).paint("canvasRed")
    m.box(0.2, 0.24, 0.2).at(0, 2.5, 0.92).paint("lantern").use("lamp")
    m.light(0, 2.6, 1.0)

    # Gear on the foredeck.
    m.box(0.55, 0.4, 0.5).at(-0.3, 0.6, 1.75).paint("crate")
    m.cylinder(0.22, 0.1, 7).at(0.3, 0.62, 1.6).paint("rope")
    m.box(0.7, 0.14, 0.6).at(0.15, 0.55, 0.0).paint("net")


@model("quay", "dock", sits="water")
def quay(m, v):
    # A stone landing where a dock meets the shore. Its top is level with a
    # dock's deck, 0.8 m above the sea. The dock joins the middle of its +z side.
    width, depth, top = 7.0, 3.0, 0.8
    m.box(width, top + 0.92, depth).at(0, -1.0, 0).paint("rock")
    for i in range(7):
        m.box(1.0, 0.08, depth).at(-3.0 + i, top - 0.08, 0).paint(
            "rockLight" if i % 2 == 0 else "rock"
        )
    # A kerb along the seaward edge, open where the dock joins.
    for x in (-2.4, 2.4):
        m.box(2.2, 0.14, 0.3).at(x, top, depth / 2 - 0.15).paint("rockDark")
        m.cylinder(0.17, 0.5, 6, top=0.2).at(x * 1.29, top, depth / 2 - 0.5).paint("iron")
    # One step down to the beach on the -x side.
    m.box(0.5, 1.66, 1.5).at(-width / 2 - 0.25, -1.0, -0.4).paint("rockDark")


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


@model("dock-berth", "dock", sits="water")
def dock_berth(m, v):
    """
    A finger of the boat dock, 1.6 m wide and 6 m long along z, where a boat
    ties up. Its deck is 0.8 m above the sea, level with the dock's.
    """
    length, width = 6.0, 1.6
    for i in range(10):
        m.box(width, 0.16, 0.57).at(m.between(-0.03, 0.03), 0.64, -2.7 + i * 0.6).paint(
            m.pick(("plank", "plankDark"))
        )
    for x in (-0.62, 0.62):
        m.box(0.12, 0.16, length).at(x, 0.48, 0).paint("post")
    for z in (-2.6, 0, 2.6):
        for x in (-0.75, 0.75):
            m.cylinder(0.15, 2.4, 6, top=0.13).at(x, -1.3, z).paint("post")
    # Bollards to tie up to, and a number board at the far end.
    for z in (-1.3, 2.2):
        m.cylinder(0.12, 0.35, 6).at(0.55, 0.8, z).paint("iron")
        m.cylinder(0.16, 0.06, 6).at(0.55, 1.12, z).paint("iron")
    m.box(0.08, 0.9, 0.08).at(-0.62, 0.8, 2.85).paint("post")
    m.box(0.5, 0.36, 0.05).at(-0.62, 1.5, 2.9).paint("paintWhite")
