"""
Landings that no longer look alike (task 5.10): the same three metres of jetty,
the same head to it and the same bell, in one of ten makes. Which place has which
is in packages/content/src/maps/landings.ts. Every one is as wide and as long as
`dock-straight` and `dock-end` and has its deck as high, so any may stand for them.
"""

import math

from kit import model

DECK = 0.8
GROUP = "kit-landings"
# The two pieces: half as wide, half as long.
STRAIGHT, END = (1.2, 1.5), (2.8, 1.8)


def _stones(m, wide, long, tones, gap=0.03, high=0.5):
    """Courses of cut blocks, each laid across the joints of the last."""
    rows = round(long * 2 / 0.75)
    deep = long * 2 / rows
    for i in range(rows):
        count = max(2, round(wide * 2 / 1.25)) + i % 2
        for k in range(count):
            across = wide * 2 / count
            m.box(across - gap, high, deep - gap).at(
                -wide + (k + 0.5) * across, DECK - high - m.between(0, 0.03), -long + (i + 0.5) * deep
            ).paint(m.pick(tones))
    for x in (-wide * 0.62, wide * 0.62):
        m.box(0.7, 2.2, long * 1.1).at(x, -1.7, 0).paint(tones[-1])


def _boards(m, wide, long, tones, tilt=0.0):
    rows = round(long * 2 / 0.6)
    for i in range(rows):
        m.box(wide * 2, 0.16, 0.57).tilt(z=m.between(-tilt, tilt)).at(m.between(-0.03, 0.03), DECK - 0.16, -long + (i + 0.5) * 0.6).paint(
            tones[i % len(tones)]
        )


def _legs(m, wide, long, colour, thick=0.17, top=0.0, sides=6):
    """The posts it stands on, at its sides, up to so far over the deck."""
    for x in (-wide + 0.12, wide - 0.12):
        for z in (-long + 0.3, long - 0.3) if long > 1.6 else (-long + 0.3,):
            m.cylinder(thick, 2.1 + top, sides, top=thick * 0.9).at(x, -1.3, z).paint(colour)


def _beams(m, wide, long, colour):
    for x in (-wide * 0.75, wide * 0.75):
        m.box(0.14, 0.16, long * 2).at(x, DECK - 0.32, 0).paint(colour)


def stone(m, wide, long):
    _stones(m, wide, long, ("rockLight", "rock", "rockLight", "rockDark"))


def slate(m, wide, long):
    """Heads of basalt columns, as they stand in the sea by a fire mountain."""
    size = 0.44 if wide < 2 else 0.6
    # What shows between them, and at the edges where they do not reach.
    m.box(wide * 2, 0.4, long * 2).at(0, DECK - 0.46, 0).paint("blackSandDark")
    rows = round(long * 2 / (size * 1.5))
    for i in range(rows + 1):
        z = -long + 0.3 + i * (long * 2 - 0.6) / rows
        count = round(wide * 2 / (size * 1.76)) - i % 2
        for k in range(count):
            x = (k - (count - 1) / 2) * size * 1.74
            m.cylinder(size, 1.5, 6).at(x, DECK - 1.5 - m.between(0, 0.05), z).paint(m.pick(("blackSandLight", "blackSand", "rockDark")))


def marble(m, wide, long):
    """Pale slabs, light and dark by turns, on two walls."""
    across = 0.8 if wide < 2 else 0.8
    count, rows = round(wide * 2 / across), round(long * 2 / 0.75)
    deep = long * 2 / rows
    for i in range(rows):
        for k in range(count):
            m.box(across - 0.02, 0.16, deep - 0.02).at(-wide + (k + 0.5) * across, DECK - 0.16, -long + (i + 0.5) * deep).paint(
                "porcelain" if (i + k) % 2 else "porcelainShade"
            )
    m.box(wide * 2 - 0.3, 0.3, long * 2).at(0, DECK - 0.46, 0).paint("ivoryShade")
    for x in (-wide * 0.7, wide * 0.7):
        m.box(0.4, 2.0, long * 1.6).at(x, -1.6, 0).paint("ivoryDark")


def log(m, wide, long):
    """Round logs with the bark on, side by side, and roped."""
    count = round(long * 2 / 0.34)
    for i in range(count):
        m.cylinder(0.17, wide * 2, 5).tilt(z=90).at(wide + m.between(-0.05, 0), DECK - 0.15, -long + (i + 0.5) * long * 2 / count).paint(
            m.pick(("trunk", "barrel", "crateDark"))
        )
    _beams(m, wide, long, "post")
    for x in (-wide + 0.3, wide - 0.3):
        m.box(0.1, 0.05, long * 2).at(x, DECK - 0.01, 0).paint("rope")
    _legs(m, wide, long, "post", 0.18, 0.05)


def salt(m, wide, long):
    """Boards the sea and the sun have bleached, one of them gone short, and salt along the edge."""
    _boards(m, wide, long, ("woodPale", "ivoryDark", "ivoryLight", "woodPale", "ivory"), 0.8)
    _beams(m, wide, long, "fenWood")
    _legs(m, wide, long, "ivoryShade", 0.16, 0.12)
    for x in (-wide + 0.12, wide - 0.12):
        m.cylinder(0.24, 0.5, 6, top=0.2).at(x, -0.1, -long + 0.3).paint("ivoryLight")


def iron(m, wide, long):
    """Plates of iron with a raised edge, riveted down."""
    rows = round(long * 2 / 1.5)
    deep = long * 2 / rows
    for i in range(rows):
        z = -long + (i + 0.5) * deep
        for side in (-1, 1):
            m.box(wide - 0.03, 0.12, deep - 0.04).at(side * wide / 2, DECK - 0.12, z).paint("clothGrey" if (i + side) % 3 else "rockDark")
            for k in range(3):
                m.box(wide * 0.62, 0.025, 0.08).at(side * wide / 2, DECK, z + (k - 1) * deep * 0.27).paint("rock")
    for x in (-wide + 0.05, wide - 0.05):
        m.box(0.1, 0.3, long * 2).at(x, DECK - 0.24, 0).paint("iron")
        for z in (-long * 0.6, 0, long * 0.6):
            m.box(0.12, 0.08, 0.12).at(x, DECK + 0.05, z).paint("brass")
    _legs(m, wide, long, "iron", 0.13)


def lamp(m, wide, long):
    """Dark boards with a row of little lamps let into the edge, which burn after dusk."""
    _boards(m, wide, long, ("plankDark", "door", "plankDark"))
    _beams(m, wide, long, "post")
    _legs(m, wide, long, "post", 0.17)
    for x in (-wide + 0.08, wide - 0.08):
        m.box(0.16, 0.06, long * 2).at(x, DECK - 0.01, 0).paint("trunk")
        for z in (-long * 0.55, long * 0.55):
            m.box(0.2, 0.16, 0.2).at(x, DECK + 0.02, z).paint("lantern").use("lamp")
            m.box(0.26, 0.04, 0.26).at(x, DECK + 0.18, z).paint("brass")


def stripe(m, wide, long):
    """A bathing jetty: every other board painted."""
    _boards(m, wide, long, ("canvasRed", "paintWhite"))
    _beams(m, wide, long, "paintWhite")
    _legs(m, wide, long, "paintWhite", 0.17, 0.1)
    for x in (-wide + 0.12, wide - 0.12):
        m.ball(0.2, 0).at(x, DECK - 0.02, -long + 0.3).paint("canvasRed")


def marsh(m, wide, long):
    """Boards that are never dry, with moss in the joints and a plank laid over the worst of it."""
    _boards(m, wide, long, ("fenWood", "fenDeck", "thatchWet", "fenWood"), 1.4)
    _beams(m, wide, long, "bogWood")
    _legs(m, wide, long, "bogWood", 0.19)
    for x, z, w, d in ((-0.82, -0.62, 0.5, 0.34), (0.7, 0.58, 0.66, 0.4), (-0.4, 0.86, 0.36, 0.2)):
        m.box(w, 0.05, d).at(x * wide, DECK - 0.02, z * long).turn(m.between(-8, 8)).paint(m.pick(("fenMoss", "fenMossSun")))
    m.box(0.34, 0.05, long * 1.5).turn(4).at(wide * 0.28, DECK + 0.0, 0).paint("woodPale")


def turf(m, wide, long):
    """Sods on a bed of logs, trodden bare along the middle."""
    m.box(wide * 2, 0.2, long * 2).at(0, DECK - 0.2, 0).paint("grass")
    for side in (-1, 1):
        for k in range(3):
            m.box(m.between(0.3, 0.55), 0.06, long * 0.6).at(side * (wide - 0.3), DECK - 0.01, (k - 1) * long * 0.64).paint(m.pick(("grassDark", "bluffGrassSun")))
    for k in range(4):
        m.box(m.between(0.7, 1.0), 0.02, long * 0.5).at(m.between(-0.12, 0.12), DECK, (k - 1.5) * long * 0.5).paint("sand")
    for i in range(4):
        m.cylinder(0.2, wide * 2 + 0.05, 6).tilt(z=90).at(wide + 0.025, DECK - 0.38, -long + (i + 0.5) * long / 2).paint("trunk" if i % 2 else "barrel")
    _legs(m, wide, long, "post", 0.18, -0.35)


def snow(m, wide, long):
    """Boards under snow that has been swept off the middle of them."""
    _boards(m, wide, long, ("plankDark", "plank", "plankDark"))
    _beams(m, wide, long, "post")
    _legs(m, wide, long, "post", 0.18, 0.02)
    for side in (-1, 1):
        for k in range(3):
            m.box(m.between(0.34, 0.6), m.between(0.07, 0.12), long * 0.66).at(side * (wide - 0.26), DECK - 0.01, (k - 1) * long * 0.66).paint("snow" if k % 2 else "iceSheet")
        for k in range(3):
            m.cone(0.07, 0.4, 4).tilt(x=180).at(side * (wide - 0.02), DECK - 0.15, (k - 1) * long * 0.5 + 0.1).paint("iceBlue")


MAKES = (stone, slate, marble, log, salt, iron, lamp, stripe, marsh, turf, snow)


def _pieces(make):
    name = make.__name__

    @model("landing-{:s}-straight".format(name), GROUP, sits="water")
    def straight(m, v):
        make(m, *STRAIGHT)
        m.stands(2.512, 3.0)

    @model("landing-{:s}-end".format(name), GROUP, sits="water")
    def end(m, v):
        make(m, *END)
        m.stands(5.65, 3.6)


for _make in MAKES:
    _pieces(_make)


# --- Bells -------------------------------------------------------------------------------


def _bell(m, y, colour="brass"):
    m.lathe([(0.34, 0), (0.3, 0.1), (0.22, 0.34), (0.15, 0.48), (0.06, 0.54)], 8).at(0, y, 0).paint(colour)
    m.ball(0.07, 0).at(0, y - 0.1, 0).paint("iron")
    m.box(0.04, 0.5, 0.04).at(0, y - 0.58, 0).paint("rope")
    m.box(0.12, 0.12, 0.12).at(0, y - 0.68, 0).paint("canvasRed")


@model("landing-bell-stone", GROUP)
def bell_stone(m, v):
    """Two rough posts and a lintel, older than the bell."""
    for x in (-0.5, 0.5):
        m.box(0.34, 1.1, 0.4).turn(x * 8).at(x, 0, 0).paint("rock")
        m.box(0.3, 1.0, 0.36).turn(-x * 10).at(x * 0.98, 1.08, 0).paint("rockLight")
    m.box(1.38, 0.3, 0.46).tilt(z=2).at(0, 2.06, 0).paint("rockDark")
    m.box(0.5, 0.05, 0.4).at(-0.3, 2.36, 0).paint("grassDark")
    _bell(m, 1.5, "bronze")
    m.stands(1.386)


@model("landing-bell-iron", GROUP)
def bell_iron(m, v):
    """A bent pipe with a gong of a bell under it."""
    m.cylinder(0.5, 0.12, 8).at(-0.18, 0, 0).paint("rockDark")
    m.cylinder(0.11, 2.3, 7).at(-0.5, 0, 0).paint("iron")
    m.box(1.0, 0.16, 0.16).at(-0.08, 2.26, 0).paint("iron")
    m.box(0.12, 0.6, 0.12).tilt(z=-42).at(-0.42, 1.82, 0).paint("clothGrey")
    for y in (0.7, 1.5):
        m.cylinder(0.16, 0.1, 7).at(-0.5, y, 0).paint("brass")
    m.box(0.05, 0.3, 0.05).at(0, 1.98, 0).paint("iron")
    _bell(m, 1.5)
    m.stands(1.386)


@model("landing-bell-log", GROUP)
def bell_log(m, v):
    """Three poles tied at the top."""
    for a in (30, 150, 270):
        x, z = math.sin(math.radians(a)) * 0.58, math.cos(math.radians(a)) * 0.58
        m.cylinder(0.09, 2.6, 5, top=0.07).tilt(x=-math.degrees(math.atan2(z, 2.4)), z=math.degrees(math.atan2(x, 2.4))).at(x, 0, z).paint("trunk")
    m.cylinder(0.16, 0.2, 6).at(0, 2.2, 0).paint("rope")
    m.box(0.04, 0.3, 0.04).at(0, 1.95, 0).paint("rope")
    _bell(m, 1.45)
    m.stands(1.386)


@model("landing-bell-lamp", GROUP)
def bell_lamp(m, v):
    """A crook of dark wood with the bell on one side and a lamp on the other."""
    m.cylinder(0.42, 0.14, 8, top=0.36).paint("rockDark")
    m.box(0.16, 2.5, 0.16).paint("door")
    m.box(1.3, 0.13, 0.13).at(0, 2.3, 0).paint("door")
    m.pyramid(0.34, 0.24, 0.34).at(0, 2.5, 0).paint("clothPurple")
    m.box(0.3, 0.42, 0.3).at(-0.5, 1.76, 0).paint("lantern").use("lamp")
    m.box(0.38, 0.06, 0.38).at(-0.5, 2.18, 0).paint("brass")
    m.lathe([(0.26, 0), (0.22, 0.1), (0.15, 0.32), (0.05, 0.4)], 8).at(0.46, 1.84, 0).paint("brass")
    m.box(0.04, 0.5, 0.04).at(0.46, 1.36, 0).paint("rope")
    m.light(-0.5, 1.95, 0)
    m.stands(1.386)


@model("landing-bell-salt", GROUP)
def bell_salt(m, v):
    """Two bleached ribs that lean together."""
    for side in (-1, 1):
        m.box(0.2, 1.3, 0.24).tilt(z=side * 6).at(side * 0.56, 0, 0).paint("ivoryLight")
        m.box(0.18, 1.2, 0.2).tilt(z=side * 24).at(side * 0.47, 1.2, 0).paint("ivory")
    m.box(0.3, 0.22, 0.26).at(0, 2.16, 0).paint("ivoryDark")
    m.cylinder(0.4, 0.1, 7).at(0, 0, 0).paint("woodPale")
    m.box(0.04, 0.24, 0.04).at(0, 1.95, 0).paint("rope")
    _bell(m, 1.46)
    m.stands(1.386)
