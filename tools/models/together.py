"""
What the south beach has for two or more (task 5.59): the board that tells of it, the posts
of the rope that wants stretching, the ball, and the towers of a castle of sand.
"""

from far_hunts import bar
from kit import model


@model("together-board", "props")
def together_board(m, v):
    """A driftwood board. On it, two people are holding the two ends of something."""
    for x in (-0.85, 0.85):
        m.cylinder(0.08, 1.9, 6).at(x, 0, 0).paint("post")
    m.box(1.9, 1.1, 0.1).at(0, 0.7, 0).paint("woodPale")
    m.box(2.1, 0.12, 0.3).at(0, 1.84, 0).paint("roofBlue")
    m.box(1.7, 0.9, 0.04).at(0, 0.8, 0.06).paint("ivoryLight")
    for x, color in ((-0.5, "paintRed"), (0.5, "paintBlue")):
        m.box(0.22, 0.34, 0.04).at(x, 0.98, 0.09).paint(color)
        m.box(0.18, 0.18, 0.04).at(x, 1.36, 0.09).paint("skinMid")
        m.box(0.2, 0.08, 0.04).at(x * 0.6, 1.16, 0.09).paint("skinMid")
        for leg in (-0.06, 0.06):
            m.box(0.07, 0.16, 0.04).at(x + leg, 0.84, 0.09).paint("clothNavy")
    m.box(0.5, 0.05, 0.05).at(0, 1.17, 0.09).paint("rope")
    # The ball lies under it now and then, so one is painted there.
    m.box(0.16, 0.16, 0.04).at(0, 0.88, 0.09).paint("sunGold")


@model("rope-end", "props")
def rope_end(m, v):
    """A stout post with the rope made fast, and most of it in a heap."""
    m.cylinder(0.17, 1.15, 8).paint("post")
    m.cylinder(0.21, 0.12, 8).at(0, 1.1, 0).paint("paintWhite")
    for y in (0.72, 0.82, 0.92):
        m.cylinder(0.23, 0.08, 8).at(0, y, 0).paint("rope")
    for i, r in enumerate((0.42, 0.34, 0.26)):
        m.cylinder(r, 0.1, 9).at(0.55, i * 0.09, 0.3).paint("rope" if i % 2 == 0 else "net")


@model("long-rope", "props", sits="free")
def long_rope(m, v):
    """Eight metres of it from post to post, with a wash of small flags on it. It hangs where it hangs."""

    def hangs(x):
        return 0.62 + 0.26 * (x / 4) ** 2

    steps = [-4 + i for i in range(9)]
    for a, b in zip(steps, steps[1:]):
        bar(m, (a, hangs(a), 0), (b, hangs(b), 0), 0.07, "rope")
    for i, x in enumerate((-2.9, -1.7, -0.6, 0.6, 1.7, 2.9)):
        color = ("paintRed", "paintWhite", "paintBlue")[i % 3]
        m.box(0.42, 0.3, 0.05).at(x, hangs(x) - 0.33, 0).paint(color)


@model("beach-ball", "props", sits="free")
def beach_ball(m, v):
    """Larger than life, as it has to be seen in the air. Its middle is its middle."""
    bands = (
        ("paintWhite", (0.0, -0.44), (0.22, -0.38)),
        ("paintRed", (0.22, -0.38), (0.4, -0.18)),
        ("sunGold", (0.4, -0.18), (0.44, 0.0)),
        ("paintBlue", (0.44, 0.0), (0.4, 0.18)),
        ("paintRed", (0.4, 0.18), (0.22, 0.38)),
        ("paintWhite", (0.22, 0.38), (0.0, 0.44)),
    )
    for color, low, high in bands:
        m.lathe([low, high], 10).paint(color)


@model("sand-tower", "props", variants=4)
def sand_tower(m, v):
    """One tower of a castle, from one bucket high to four."""
    for i in range(v + 1):
        r = 0.34 - i * 0.045
        m.cylinder(r, 0.36, 8, top=r * 0.86).at(0, i * 0.36, 0).paint(
            "sand" if i % 2 == 0 else "woodPale"
        )
    top = (v + 1) * 0.36
    for x, z in ((-0.12, -0.12), (0.12, -0.12), (-0.12, 0.12), (0.12, 0.12)):
        m.box(0.1, 0.1, 0.1).at(x, top, z).paint("sand")
    if v == 3:
        m.box(0.04, 0.5, 0.04).at(0, top, 0).paint("post")
        m.box(0.3, 0.16, 0.03).at(0.16, top + 0.32, 0).paint("paintRed")


@model("draughts-table", "props")
def draughts_table(m, v):
    """The draughts board on the green (task 5.49): a keg with a board on it, a stool to each side, and a game that somebody left."""
    m.lathe([(0.24, 0), (0.32, 0.2), (0.32, 0.44), (0.25, 0.64)], 8).paint("barrel")
    m.lathe([(0.325, 0.3), (0.325, 0.36)], 8).paint("iron")
    m.box(0.94, 0.07, 0.94).at(0, 0.64, 0).paint("post")
    m.box(0.8, 0.02, 0.8).at(0, 0.71, 0).paint("ivoryLight")
    for row in range(4):
        for col in range(2):
            x = -0.3 + 0.2 * (col * 2 + row % 2)
            m.box(0.2, 0.012, 0.2).at(x, 0.725, -0.3 + 0.2 * row).paint("clothNavy")
    for x, z, color in (
        (-0.3, -0.3, "paintRed"), (0.1, -0.3, "paintRed"), (0.3, -0.1, "paintRed"),
        (-0.3, 0.1, "paintWhite"), (-0.1, 0.3, "paintWhite"), (0.3, 0.3, "paintWhite"),
    ):
        m.cylinder(0.075, 0.05, 6).at(x, 0.735, z).paint(color)
    for x in (-0.95, 0.95):
        m.cylinder(0.21, 0.4, 8, top=0.18).at(x, 0, 0).paint("woodPale")
        m.cylinder(0.23, 0.06, 8).at(x, 0.4, 0).paint("roofBlue")
