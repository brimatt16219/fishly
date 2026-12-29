"""
The workshop yard of Lanternquay (task 5.131): a great roof on posts beside the
tackle shop, open to the north, with the workbench of the game (`props.py`) in
the middle of it and all that rods are made with about it. One sees from the
road what is made there, and walks straight in.

It is written round the middle of its floor, 6 m across and 5.6 m deep, in
packages/content/src/maps/lanternquayIsland.ts. The roof stands in nobody's way: its
posts are a model of their own, which does.
"""

import math

from kit import model

WIDE, DEEP = 6.0, 5.6
EAVES, RIDGE = 3.45, 4.9


@model("yard-roof", "buildings", sits="air")
def yard_roof(m, v):
    """Shingles on rafters, mended with whatever was there, with a hole for the smoke; and the beams it rests on."""
    m.stands()
    half = DEEP / 2 + 0.45
    slope = math.degrees(math.atan2(RIDGE - EAVES, half))
    run = math.hypot(half, RIDGE - EAVES)
    for z in (-2.45, 2.45):
        m.box(WIDE + 0.5, 0.2, 0.2).at(0, 3.26, z).paint("plankDark")
    for x in (-2.7, 0, 2.7):
        m.box(0.18, 0.18, DEEP - 0.5).at(x, 3.38, 0).paint("plankDark")
        m.box(0.16, RIDGE - 3.6, 0.16).at(x, 3.5, 0).paint("post")
    m.box(WIDE + 0.9, 0.16, 0.2).at(0, RIDGE - 0.1, 0).paint("post")
    for side in (-1, 1):
        for row in range(4):
            # From the eaves up, each course on the last.
            along = (row + 0.5) / 4
            y = EAVES + (RIDGE - EAVES) * along + 0.03
            z = side * half * (1 - along)
            for i in range(5):
                wide = (WIDE + 0.9) / 5
                tone = ("roofDark", "roof", "roofDark", "roof", "kilnBrick")[(i * 2 + row * 3 + (side > 0)) % 5]
                if side > 0 and (row, i) == (1, 3):
                    tone = "canvasBlue"
                m.box(wide - 0.04, 0.1, run / 4 + 0.12).tilt(x=side * slope + side * 3).at(
                    -(WIDE + 0.9) / 2 + (i + 0.5) * wide, y, z
                ).paint(tone)
    m.box(WIDE + 1.0, 0.14, 0.36).at(0, RIDGE + 0.06, 0).paint("roofDark")
    # The chimney of the forge comes out of the back.
    m.box(0.72, 2.3, 0.72).at(1.85, 3.4, -1.95).paint("kilnBrick")
    m.box(0.88, 0.16, 0.88).at(1.85, 5.7, -1.95).paint("rockDark")


@model("yard-post", "props")
def yard_post(m, v):
    """One of its posts, on a stone, with its braces."""
    m.box(0.42, 0.26, 0.42).paint("rock")
    m.box(0.24, 3.1, 0.24).at(0, 0.2, 0).paint("post")
    for side in (-1, 1):
        m.box(0.12, 0.8, 0.12).tilt(z=side * -45).at(side * 0.06, 2.66, 0).paint("plankDark")


@model("yard-floor", "props")
def yard_floor(m, v):
    """Trodden boards laid on the grass, with shavings in every crack."""
    m.stands()
    for i in range(9):
        z = -2.55 + i * 0.64
        for x, wide in ((-1.48, 2.8), (1.42, 2.9)):
            m.box(wide - 0.05, 0.05, 0.58).at(x + 0.1 * (i % 2), 0, z).paint(("barrel", "plankDark", "crateDark")[(i * 2 + (x > 0)) % 3])
    for i in range(14):
        m.box(0.2, 0.02, 0.07).turn(i * 47).at(m.between(-2.6, 1.4), 0.05, m.between(-1.6, 2.2)).paint("woodPale")


@model("yard-forge", "props")
def yard_forge(m, v):
    """The hearth, its coals never out, a hood over it and a bellows as large as a dog."""
    m.box(1.6, 0.8, 1.15).paint("kilnBrick")
    for y in (0.22, 0.5):
        for i in range(4):
            m.box(0.32, 0.18, 0.04).at(-0.58 + i * 0.39 + 0.1 * (y > 0.3), y, 0.58).paint("roofDark" if i % 2 else "door")
    m.box(1.72, 0.12, 1.27).at(0, 0.8, 0).paint("rockDark")
    m.box(1.0, 0.1, 0.7).at(0, 0.88, 0.04).paint("mothCinder").use("flame")
    for x, z in ((-0.3, 0.1), (0.05, -0.1), (0.3, 0.16), (-0.05, 0.24)):
        m.box(0.17, 0.12, 0.15).turn(x * 90).at(x, 0.95, z).paint("lantern" if x > 0 else "emberGold").use("flame")
    # A hoop going red in it.
    m.box(0.9, 0.06, 0.06).turn(28).at(0.42, 1.06, 0.28).paint("iron")
    for x in (-0.78, 0.78):
        m.box(0.12, 1.0, 0.12).at(x, 0.9, -0.44).paint("iron")
    m.pyramid(1.7, 1.3, 1.2).at(0, 1.75, -0.1).paint("rockDark")
    m.box(0.66, 1.5, 0.66).at(0, 2.2, -0.1).paint("kilnBrick")
    # The bellows.
    with m.group() as bellows:
        m.box(0.5, 0.08, 0.72).paint("plank")
        m.box(0.42, 0.22, 0.6).at(0, 0.08, 0).paint("canvasRed")
        m.box(0.5, 0.08, 0.72).tilt(x=8).at(0, 0.28, 0).paint("plank")
        m.box(0.1, 0.08, 0.5).at(0, 0.32, -0.5).paint("post")
    bellows.turn(90).at(-1.24, 0.5, 0)
    m.box(0.36, 0.5, 0.4).at(-1.24, 0, 0).paint("post")
    m.light(0, 1.3, 0.62)


@model("yard-anvil", "props")
def yard_anvil(m, v):
    """The anvil on its stump, a hammer left on it, and the tub that hisses."""
    m.cylinder(0.32, 0.5, 9).paint("trunk")
    m.cylinder(0.33, 0.08, 9).at(0, 0.36, 0).paint("iron")
    m.box(0.34, 0.12, 0.26).at(0, 0.5, 0).paint("iron")
    m.box(0.2, 0.14, 0.18).at(0, 0.6, 0).paint("iron")
    m.box(0.56, 0.16, 0.28).at(0, 0.72, 0).paint("rockDark")
    m.box(0.52, 0.02, 0.24).at(0, 0.88, 0).paint("fishSilver")
    m.cone(0.12, 0.34, 6).tilt(z=-90).at(0.28, 0.8, 0).paint("rockDark")
    m.box(0.06, 0.05, 0.42).turn(24).at(-0.1, 0.9, 0.06).paint("woodPale")
    m.box(0.22, 0.12, 0.12).turn(24).at(-0.02, 0.89, 0.2).paint("clothGrey")


@model("yard-tub", "props")
def yard_tub(m, v):
    """What hot iron goes into, and a pair of tongs in it."""
    m.lathe([(0.32, 0), (0.38, 0.5)], 9).paint("barrel")
    m.cylinder(0.385, 0.06, 9).at(0, 0.36, 0).paint("iron")
    m.cylinder(0.34, 0.02, 9).at(0, 0.49, 0).paint("deepWater")
    for turn in (-7, 7):
        m.box(0.04, 0.8, 0.04).tilt(z=turn - 12).at(0.1, 0.25, 0.04).paint("iron")


@model("yard-timber", "props")
def yard_timber(m, v):
    """Poles, staves and planks on end, sorted by nobody: a rack 2.6 m wide against the back."""
    m.box(2.6, 0.14, 0.62).paint("post")
    for x in (-1.3, 0, 1.3):
        m.box(0.12, 2.2, 0.12).at(x, 0, -0.24).paint("post")
        m.box(0.1, 0.1, 0.6).at(x, 1.42, 0.02).paint("post")
    m.box(2.7, 0.1, 0.1).at(0, 1.42, 0.3).paint("plankDark")
    m.box(2.7, 0.1, 0.1).at(0, 2.1, -0.24).paint("plankDark")
    tones = ("woodPale", "plank", "birchBark", "crate", "trunk", "woodPale", "fenRootTop", "barrel")
    for i in range(15):
        x = -1.18 + i * 0.168
        tall = 2.0 + 0.5 * ((i * 7) % 5) / 4
        lean = ((i * 5) % 7 - 3) * 0.9
        if i in (4, 5, 10):
            m.box(0.2, tall, 0.06).tilt(x=-4, z=lean).at(x, 0.14, 0.1).paint(tones[i % 8])
        else:
            m.cylinder(0.055, tall, 5).tilt(x=-5, z=lean).at(x, 0.14, 0.08 + 0.1 * (i % 2)).paint(tones[i % 8])


@model("yard-rods", "props")
def yard_rods(m, v):
    """Six rods on the pegs of a frame, from a bare stick to one that wants only its line: 2.4 m wide."""
    for x in (-1.2, 1.2):
        m.box(0.12, 2.0, 0.12).at(x, 0, 0).paint("post")
        m.box(0.12, 0.1, 0.7).at(x, 0, 0).paint("post")
    m.box(2.5, 0.1, 0.1).at(0, 1.96, 0).paint("post")
    for i in range(6):
        y = 0.36 + i * 0.28
        for x in (-1.06, 1.06):
            m.box(0.06, 0.06, 0.2).at(x, y - 0.06, 0.12).paint("iron")
        m.cylinder(0.05, 2.2, 5, top=0.035).tilt(z=90).at(1.1, y + 0.02, 0.16).paint("birchBark" if i < 2 else "plank")
        if i > 0:
            m.cylinder(0.075, 0.42, 6).tilt(z=90).at(1.0, y + 0.02, 0.16).paint("trunk")
        if i > 2:
            for k in range(4):
                m.box(0.05, 0.13, 0.13).at(0.36 - k * 0.38, y - 0.04, 0.16).paint(("canvasRed", "sunGold", "clothTeal")[i % 3])
        if i > 3:
            m.cylinder(0.12, 0.1, 8).tilt(x=90).at(0.66, y - 0.04, 0.22).paint("brass")


@model("yard-trestle", "props")
def yard_trestle(m, v):
    """A rod on two trestles with its rings being tied on: glue in a pot, thread on its reels, a stool drawn up."""
    for x in (-0.8, 0.8):
        for side in (-1, 1):
            m.box(0.08, 0.86, 0.08).tilt(x=side * 14).at(x, 0, -side * 0.12 + side * 0.24).paint("post")
        m.box(0.12, 0.1, 0.5).at(x, 0.8, 0).paint("plankDark")
        m.box(0.12, 0.12, 0.06).at(x, 0.9, 0.1).paint("plankDark")
        m.box(0.12, 0.12, 0.06).at(x, 0.9, -0.1).paint("plankDark")
    m.cylinder(0.055, 2.5, 6, top=0.035).tilt(z=90).at(1.2, 0.97, 0).paint("woodPale")
    m.cylinder(0.085, 0.5, 6).tilt(z=90).at(1.15, 0.97, 0).paint("canvasRed")
    for x in (0.3, -0.25):
        m.box(0.07, 0.17, 0.17).at(x, 0.89, 0).paint("sunGold")
    m.cylinder(0.18, 0.3, 8).at(-0.1, 0, 0.5).paint("crate")
    m.lathe([(0.1, 0.3), (0.14, 0.42), (0.1, 0.5)], 8).at(-0.1, 0, 0.5).paint("iron")
    m.box(0.03, 0.26, 0.03).tilt(z=-20).at(-0.08, 0.44, 0.5).paint("woodPale")
    for x, colour in ((0.24, "clothTeal"), (0.42, "canvasRed"), (0.33, "sunGold")):
        m.cylinder(0.08, 0.16, 7).at(x, 0, 0.42 + 0.14 * (colour == "sunGold")).paint(colour)


@model("yard-tools", "props")
def yard_tools(m, v):
    """A board with a painted shape for each tool, and most of the tools: 1.7 m wide, on two legs of its own."""
    for x in (-0.8, 0.8):
        m.box(0.12, 2.3, 0.12).at(x, 0, 0).paint("post")
    m.box(1.76, 1.3, 0.08).at(0, 1.0, 0.04).paint("clothTeal")
    m.box(1.86, 0.1, 0.24).at(0, 0.92, 0.1).paint("plankDark")
    # A saw, two hammers, a drawknife, a square and what is lent out.
    m.box(0.62, 0.17, 0.04).tilt(z=8).at(-0.42, 1.9, 0.1).paint("fishSilver")
    m.box(0.2, 0.2, 0.06).tilt(z=8).at(-0.7, 1.86, 0.11).paint("canvasRed")
    for x in (0.2, 0.44):
        m.box(0.06, 0.46, 0.05).at(x, 1.6, 0.11).paint("woodPale")
        m.box(0.2, 0.11, 0.08).at(x, 2.02, 0.11).paint("iron")
    m.box(0.5, 0.08, 0.04).at(-0.5, 1.46, 0.1).paint("fishSilver")
    for x in (-0.74, -0.26):
        m.box(0.07, 0.2, 0.06).at(x, 1.36, 0.11).paint("woodPale")
    m.box(0.05, 0.4, 0.04).at(0.7, 1.3, 0.1).paint("brass")
    m.box(0.26, 0.05, 0.04).at(0.6, 1.3, 0.1).paint("brass")
    m.box(0.06, 0.42, 0.02).at(0.12, 1.1, 0.09).paint("ivoryLight")
    m.box(0.22, 0.12, 0.02).at(0.12, 1.46, 0.09).paint("ivoryLight")
    for i in range(4):
        m.lathe([(0.06, 1.02), (0.08, 1.1), (0.06, 1.18)], 6).at(-0.62 + i * 0.22, 0, 0.14).paint(("canvasRed", "sunGold", "fishBlue", "paintWhite")[i])


@model("yard-sign", "props")
def yard_sign(m, v):
    """A hammer across a rod, cut out of plank, that hangs from the front beam: its foot is the beam."""
    m.stands()
    for x in (-0.5, 0.5):
        m.box(0.04, 0.24, 0.04).at(x, 0.72, 0).paint("iron")
    m.box(1.4, 0.72, 0.08).paint("woodPale")
    m.box(1.5, 0.08, 0.1).at(0, 0.68, 0).paint("plankDark")
    m.box(1.5, 0.08, 0.1).at(0, -0.03, 0).paint("plankDark")
    m.box(1.16, 0.08, 0.05).tilt(z=22).at(0, 0.33, 0.05).paint("canvasRed")
    m.box(0.07, 0.56, 0.05).tilt(z=34).at(0.14, 0.12, 0.08).paint("post")
    m.box(0.36, 0.17, 0.07).tilt(z=34).at(-0.16, 0.44, 0.09).paint("iron")
