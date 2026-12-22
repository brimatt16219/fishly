"""Buildings. Doors face +z."""

from kit import model


@model("hut", "buildings")
def hut(m, v):
    m.box(4.3, 0.25, 3.5).paint("rockDark")
    m.box(4.0, 2.6, 3.2).at(0, 0.2, 0).paint("wall")
    m.pyramid(4.9, 1.8, 4.1).at(0, 2.8, 0).paint("roof")
    m.box(0.9, 1.6, 0.12).at(0.6, 0.25, 1.6).paint("door")
    m.box(0.8, 0.7, 0.12).at(-1.0, 1.35, 1.6).paint("window").use("window")
    m.box(1.0, 0.08, 0.16).at(-1.0, 1.27, 1.62).paint("woodPale")
    m.box(0.5, 1.3, 0.5).at(-1.2, 3.0, -0.6).paint("rock")


@model("shack", "buildings", variants=2)
def shack(m, v):
    roof = ("roofBlue", "roofDark")[v]
    m.box(3.0, 2.2, 2.4).paint("plank")
    for x in (-1.5, 1.5):
        for z in (-1.2, 1.2):
            m.box(0.16, 2.2, 0.16).at(x * 0.97, 0, z * 0.96).paint("post")
    m.prism(3.5, 1.1, 2.9).at(0, 2.2, 0).paint(roof)
    m.box(0.85, 1.55, 0.1).at(-0.5, 0, 1.2).paint("door")
    m.box(0.6, 0.5, 0.1).at(0.7, 1.1, 1.2).paint("window").use("window")
    m.box(0.76, 0.07, 0.14).at(0.7, 1.03, 1.22).paint("woodPale")


@model("tackle-shop", "buildings")
def tackle_shop(m, v):
    m.box(5.5, 0.3, 3.9).paint("rockDark")
    m.box(5.2, 2.8, 3.6).at(0, 0.25, 0).paint("wall")
    m.prism(4.5, 1.7, 5.9).turn(90).at(0, 3.05, 0).paint("roofBlue")
    m.box(1.0, 1.8, 0.12).at(0, 0.3, 1.8).paint("door")
    for x in (-1.7, 1.7):
        m.box(0.9, 0.8, 0.12).at(x, 1.3, 1.8).paint("window").use("window")
        m.box(1.06, 0.08, 0.16).at(x, 1.22, 1.82).paint("woodPale")
    for i in range(4):
        m.box(1.2, 0.06, 1.1).tilt(x=20).at(-1.8 + i * 1.2, 2.55, 2.2).paint(
            "canvasBlue" if i % 2 == 0 else "canvas"
        )
    # A signboard standing on the roof's front slope, where the camera sees it.
    for x in (-0.7, 0.7):
        m.box(0.08, 0.5, 0.08).at(x, 3.15, 1.9).paint("post")
    m.box(1.9, 0.6, 0.08).at(0, 3.5, 1.9).paint("woodPale")
    m.ball(0.16).scale(2.6, 0.9, 0.5).at(0, 3.66, 1.96).paint("fishBlue")
    m.box(0.6, 1.5, 0.6).at(1.6, 3.4, -0.5).paint("rock")


@model("lighthouse", "buildings")
def lighthouse(m, v):
    m.cylinder(1.9, 0.5, 8, top=1.7).paint("rock")
    m.cylinder(1.45, 2.2, 8, top=1.32).at(0, 0.5, 0).paint("paintWhite")
    m.cylinder(1.32, 1.6, 8, top=1.2).at(0, 2.7, 0).paint("paintRed")
    m.cylinder(1.2, 2.0, 8, top=1.06).at(0, 4.3, 0).paint("paintWhite")
    m.cylinder(1.45, 0.16, 8).at(0, 6.3, 0).paint("iron")
    m.cylinder(0.75, 1.0, 8).at(0, 6.46, 0).paint("lantern").use("lamp")
    m.cone(1.0, 0.8, 8).at(0, 7.46, 0).paint("roof")
    m.ball(0.12).at(0, 8.2, 0).paint("iron")
    m.box(0.8, 1.5, 0.14).at(0, 0.5, 1.36).paint("door")
    m.box(0.4, 0.5, 0.1).at(0, 3.3, 1.2).paint("window").use("window")
    m.light(0, 6.95, 0)


@model("well", "buildings")
def well(m, v):
    m.cylinder(0.78, 0.7, 8).paint("rock")
    m.cylinder(0.6, 0.02, 8).at(0, 0.7, 0).paint("deepWater")
    for x in (-0.72, 0.72):
        m.box(0.1, 2.0, 0.1).at(x, 0, 0).paint("post")
    m.prism(1.3, 0.55, 2.0).turn(90).at(0, 2.0, 0).paint("roof")
    m.cylinder(0.05, 1.5, 5).tilt(z=90).at(0.75, 1.55, 0).paint("post")
    m.box(0.03, 0.5, 0.03).at(0, 1.05, 0).paint("rope")
    m.lathe([(0.11, 0), (0.14, 0.22)], 6).at(0, 0.85, 0).paint("plank")


# The town round the market square. Houses are closed for now. Each comes in
# versions with a different wall and roof, so a street is not all one colour.
HOUSE_COLOURS = (
    ("wall", "roof"),
    ("wallYellow", "roofBlue"),
    ("wallBlue", "roofDark"),
    ("wallPink", "roofBlue"),
)


def _window(m, x, y, z, lit=True):
    m.box(0.7, 0.75, 0.12).at(x, y, z).paint("window").use("window")
    m.box(0.86, 0.08, 0.16).at(x, y - 0.08, z + 0.02).paint("woodPale")


@model("house-tall", "buildings", variants=4)
def house_tall(m, v):
    """Two floors, with the gable to the street."""
    wall, roof = HOUSE_COLOURS[v]
    m.box(4.7, 0.25, 4.3).paint("rockDark")
    m.box(4.4, 4.4, 4.0).at(0, 0.2, 0).paint(wall)
    m.box(4.6, 0.14, 4.2).at(0, 2.35, 0).paint("plankDark")
    m.prism(5.2, 2.2, 4.8).at(0, 4.6, 0).paint(roof)
    m.box(1.0, 1.8, 0.12).at(-1.1, 0.25, 2.0).paint("door")
    _window(m, 1.0, 1.15, 2.0)
    for x in (-1.1, 1.0):
        _window(m, x, 3.1, 2.0)
    m.box(0.6, 1.4, 0.6).at(1.4, 5.0, -0.8).paint("rock")


@model("house-narrow", "buildings", variants=4)
def house_narrow(m, v):
    """A tall, thin house with a shop window, for the square."""
    wall, roof = HOUSE_COLOURS[(v + 1) % len(HOUSE_COLOURS)]
    m.box(3.4, 0.25, 4.0).paint("rockDark")
    m.box(3.1, 4.9, 3.7).at(0, 0.2, 0).paint(wall)
    m.prism(3.7, 1.9, 4.3).turn(90).at(0, 5.1, 0).paint(roof)
    m.box(0.9, 1.8, 0.12).at(0.85, 0.25, 1.85).paint("door")
    m.box(1.4, 1.0, 0.12).at(-0.6, 0.85, 1.85).paint("window").use("window")
    m.box(1.6, 0.1, 0.18).at(-0.6, 0.78, 1.88).paint("woodPale")
    _window(m, 0, 3.2, 1.85)
    for i in range(3):
        m.box(0.62, 0.05, 0.8).tilt(x=22).at(-1.25 + i * 0.62, 2.15, 2.2).paint(
            ("canvasRed", "canvas", "canvasBlue")[(v + i) % 3]
        )


@model("cottage", "buildings", variants=2)
def cottage(m, v):
    """One low floor under a deep roof."""
    wall, roof = HOUSE_COLOURS[v * 2]
    m.box(4.4, 0.25, 3.4).paint("rockDark")
    m.box(4.1, 2.2, 3.1).at(0, 0.2, 0).paint(wall)
    m.prism(4.9, 1.9, 3.9).turn(90).at(0, 2.35, 0).paint(roof)
    m.box(0.9, 1.6, 0.12).at(0, 0.25, 1.55).paint("door")
    for x in (-1.3, 1.3):
        _window(m, x, 1.0, 1.55)
    m.box(0.5, 1.2, 0.5).at(-1.3, 3.0, -0.4).paint("rock")


@model("warehouse", "buildings")
def warehouse(m, v):
    """A long store by the harbour, its big doors to the water."""
    m.box(6.6, 0.25, 9.4).paint("rockDark")
    m.box(6.2, 3.6, 9.0).at(0, 0.2, 0).paint("plank")
    for z in (-4.4, -1.5, 1.5, 4.4):
        for x in (-3.1, 3.1):
            m.box(0.2, 3.6, 0.2).at(x, 0.2, z).paint("post")
    m.prism(7.0, 2.0, 9.6).at(0, 3.8, 0).paint("roofDark")
    m.box(2.6, 2.6, 0.12).at(0, 0.25, 4.5).paint("plankDark")
    m.box(0.08, 2.6, 0.14).at(0, 0.25, 4.56).paint("post")
    m.box(1.8, 0.5, 0.1).at(0, 3.0, 4.52).paint("woodPale")


@model("aquarium-hall", "buildings")
def aquarium_hall(m, v):
    """
    The aquarium, on the square's south side, its doors facing +z. They stand
    a little open on a lit hall, and a player goes in by them.
    """
    width, depth, height = 9.0, 7.0, 4.6
    m.box(width + 0.6, 0.35, depth + 0.6).paint("rockDark")
    # Three steps up to the doors.
    for i in range(3):
        m.box(3.6 - i * 0.3, 0.12 * (i + 1), 0.4).at(0, 0, depth / 2 + 1.0 - i * 0.4).paint(
            "rockLight" if i % 2 == 0 else "rock"
        )
    m.box(width, height, depth).at(0, 0.3, 0).paint("wallBlue")
    # Pale stone pillars down the front, and a band under the roof.
    for x in (-4.3, -1.9, 1.9, 4.3):
        m.box(0.5, height, 0.4).at(x, 0.3, depth / 2 + 0.05).paint("rockLight")
    m.box(width + 0.3, 0.35, depth + 0.3).at(0, height + 0.25, 0).paint("rockLight")
    # A deep roof, and a glass lantern along its ridge that glows at night.
    m.prism(depth + 0.8, 2.3, width + 0.8).turn(90).at(0, height + 0.6, 0).paint("roofBlue")
    m.box(3.2, 0.8, 1.2).at(0, height + 2.7, 0).paint("window").use("window")
    m.prism(1.4, 0.6, 3.4).turn(90).at(0, height + 3.5, 0).paint("roofDark")
    # The doorway, lit from inside, and its two doors folded back.
    m.box(2.4, 2.8, 0.08).at(0, 0.35, depth / 2).paint("window").use("window")
    m.box(2.0, 0.06, 0.9).at(0, 0.34, depth / 2 + 0.3).paint("roofDark")
    for side in (-1, 1):
        with m.group() as door:
            m.box(1.15, 2.75, 0.1).at(side * -0.575, 0, 0).paint("door")
            for y in (0.4, 1.9):
                m.box(1.15, 0.14, 0.14).at(side * -0.575, y, 0).paint("iron")
            m.ball(0.09, 1).at(side * -1.0, 1.15, 0.08).paint("brass")
        door.turn(side * 62).at(side * 1.24, 0.35, depth / 2 + 0.06)
    # Tall windows either side, and a round one over the doors with a fish in it.
    for x in (-3.1, 3.1):
        m.box(1.0, 2.0, 0.12).at(x, 1.2, depth / 2 + 0.02).paint("window").use("window")
        m.box(1.2, 0.1, 0.18).at(x, 1.12, depth / 2 + 0.05).paint("rockLight")
    m.cylinder(0.85, 0.14, 10).tilt(x=90).at(0, 3.25, depth / 2 + 0.05).paint("rockLight")
    m.cylinder(0.68, 0.14, 10).tilt(x=90).at(0, 3.25, depth / 2 + 0.1).paint("window").use("window")
    m.ball(0.2).scale(2.4, 1.0, 0.4).at(0, 3.25, depth / 2 + 0.2).paint("fishBlue")
    # A sign on the roof's front slope, where the camera sees it.
    for x in (-1.2, 1.2):
        m.box(0.1, 0.6, 0.1).at(x, height + 0.7, depth / 2 - 0.2).paint("post")
    m.box(3.0, 0.75, 0.1).at(0, height + 1.1, depth / 2 - 0.2).paint("paintWhite")
    for i, colour in enumerate(("fishBlue", "paintRed", "fishSilver")):
        m.ball(0.14).scale(2.2, 0.9, 0.5).at(-0.8 + i * 0.8, height + 1.47, depth / 2 - 0.12).paint(colour)


@model("harbourmaster", "buildings")
def harbourmaster(m, v):
    """
    The harbourmaster's hut by the boat dock, its counter facing +z, with a
    lookout on top, a bell and a flag.
    """
    m.box(4.0, 0.3, 3.6).paint("rockDark")
    m.box(3.6, 2.6, 3.2).at(0, 0.25, 0).paint("wallYellow")
    m.prism(3.8, 1.2, 4.2).turn(90).at(0, 2.85, 0).paint("roofDark")
    # The counter: a wide window with a shelf and a striped awning.
    m.box(2.0, 0.9, 0.12).at(-0.5, 1.15, 1.62).paint("window").use("window")
    m.box(2.3, 0.1, 0.45).at(-0.5, 1.05, 1.8).paint("woodPale")
    for i in range(4):
        m.box(0.6, 0.05, 0.9).tilt(x=20).at(-1.4 + i * 0.6, 2.25, 1.95).paint(
            "canvasRed" if i % 2 == 0 else "canvas"
        )
    m.box(0.9, 1.8, 0.12).at(1.25, 0.3, 1.62).paint("door")
    # A board of berth tags beside the door.
    m.box(0.7, 0.6, 0.06).at(1.3, 2.25, 1.66).paint("plankDark")
    for i in range(3):
        m.box(0.14, 0.2, 0.04).at(1.08 + i * 0.22, 2.45, 1.7).paint(("paintWhite", "paintRed", "paintBlue")[i])
    # The lookout: a little room on the roof with windows all round.
    m.box(1.6, 0.25, 1.6).at(-0.6, 3.3, -0.3).paint("plankDark")
    m.box(1.4, 1.0, 1.4).at(-0.6, 3.55, -0.3).paint("window").use("window")
    for x in (-1.25, 0.05):
        for z in (-0.95, 0.35):
            m.box(0.12, 1.0, 0.12).at(x, 3.55, z).paint("post")
    m.pyramid(1.9, 0.8, 1.9).at(-0.6, 4.55, -0.3).paint("roofBlue")
    # A bell on a bracket, and a flag on a pole.
    m.box(0.08, 0.8, 0.08).at(1.75, 1.9, 1.2).paint("iron")
    m.box(0.5, 0.06, 0.06).at(1.95, 2.65, 1.2).paint("iron")
    m.lathe([(0.0, 0.0), (0.16, 0.02), (0.13, 0.22), (0.05, 0.3)], 8).at(2.15, 2.32, 1.2).paint("lantern")
    m.cylinder(0.05, 3.2, 5).at(1.5, 2.85, -1.1).paint("post")
    m.box(0.9, 0.5, 0.04).at(1.95, 5.5, -1.1).paint("paintBlue")
    m.box(0.3, 0.5, 0.05).at(1.75, 5.5, -1.1).paint("paintWhite")
