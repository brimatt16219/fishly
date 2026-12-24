"""
The Spare Blanket, the inn of Lanternquay (task 5.115.1): one long room with four
beds in it, of which three were asked for. The outline is in
packages/content/src/insides/spareBlanket.json, and what stands where in
spareBlanket.ts beside it. Pale blue boards all over, and one yellow blanket.
"""

from insides import Room, boards, model, plain

GROUP = "inside-quay"


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


room = Room("spareBlanket.json", "spare-blanket", GROUP)
room.floor(boards(("woodPale", "crate", "woodPale", "rope"), wide=0.44), stub="paintWhite", under="post")
room.walls(plain("wallBlue", "paintWhite", "ivoryLight", foot_high=1.1))

COVERS = (
    ("canvasBlue", "canvas"),
    ("clothNavy", "wallBlue"),
    ("roofBlue", "paintWhite"),
    # Nobody has asked for this one.
    ("clothMustard", "sunGold"),
)


@here("spare-bed", 4)
def spare_bed(m, v):
    """A white iron bed, its head at -z, made so tightly that a coin would bounce. The fourth has its corner turned back."""
    cover, band = COVERS[v]
    for z, high in ((-1.06, 1.16), (1.02, 0.78)):
        for x in (-0.5, 0.5):
            m.box(0.07, high, 0.07).at(x, 0, z).paint("paintWhite")
            m.ball(0.06).at(x, high, z).paint("brass")
        m.box(1.06, 0.06, 0.05).at(0, high - 0.1, z).paint("paintWhite")
        for x in (-0.25, 0.0, 0.25):
            m.box(0.04, high - 0.5, 0.04).at(x, 0.42, z).paint("paintWhite")
    m.box(1.0, 0.1, 2.06).at(0, 0.34, -0.02).paint("paintWhite")
    m.box(0.96, 0.15, 2.0).at(0, 0.44, -0.02).paint("ivoryLight")
    m.box(0.7, 0.14, 0.38).at(0, 0.57, -0.76).paint("paintWhite")
    m.box(1.03, 0.14, 1.32).at(0, 0.49, 0.31).paint(cover)
    m.box(1.04, 0.15, 0.22).at(0, 0.49, -0.42).paint(band)
    for k in range(3):
        m.box(1.045, 0.145, 0.06).at(0, 0.49, 0.1 + k * 0.32).paint(band)
    # A chair-side box with a candle, and by the last a second pillow, in case.
    m.box(0.36, 0.5, 0.34).at(0.76, 0, -0.86).paint("crateDark")
    m.box(0.4, 0.05, 0.38).at(0.76, 0.5, -0.86).paint("crate")
    m.cylinder(0.09, 0.03, 8).at(0.76, 0.55, -0.86).paint("brass")
    m.cylinder(0.035, 0.12, 6).at(0.76, 0.58, -0.86).paint("paintWhite")
    m.box(0.04, 0.08, 0.04).at(0.76, 0.7, -0.86).paint("lantern").use("lamp")
    m.light(0.76, 0.82, -0.86)
    if v == 3:
        m.box(0.42, 0.05, 0.42).turn(45).at(0.36, 0.62, -0.32).paint("paintWhite")
        m.box(0.62, 0.13, 0.34).at(0, 0.7, -0.74).paint("paintWhite")
        m.lathe([(0.07, 0), (0.09, 0.06), (0.09, 0.14)], 8).at(0.68, 0.55, -0.74).paint("canvasRed")


@here("linen-press")
def linen_press(m, v):
    """A tall press with its doors open: blankets up to the top, and one more on top of that."""
    m.box(1.5, 2.0, 0.56).at(0, 0.06, 0).paint("paintWhite")
    m.box(1.62, 0.1, 0.68).at(0, 2.04, 0).paint("canvasBlue")
    m.box(1.56, 0.1, 0.6).paint("canvasBlue")
    m.box(1.34, 1.82, 0.05).at(0, 0.14, 0.28).paint("trunk")
    colours = ("canvasBlue", "sunGold", "wallBlue", "paintWhite", "clothMustard", "roofBlue", "canvasRed")
    for row in range(4):
        y = 0.18 + row * 0.45
        m.box(1.32, 0.05, 0.1).at(0, y - 0.05, 0.3).paint("crate")
        for k in range(2):
            for i in range(3):
                m.box(0.56, 0.11, 0.09).at(-0.33 + k * 0.66, y + i * 0.12, 0.31).paint(colours[(row * 3 + k * 2 + i) % 7])
    for side in (-1, 1):
        with m.group() as door:
            m.box(0.68, 1.82, 0.05).at(side * 0.34, 0.14, 0).paint("paintWhite")
            m.box(0.44, 0.7, 0.06).at(side * 0.34, 1.1, 0.01).paint("wallBlue")
            m.box(0.44, 0.7, 0.06).at(side * 0.34, 0.26, 0.01).paint("wallBlue")
        door.turn(side * -112 + (0 if side > 0 else 0)).at(side * 0.75, 0, 0.28)
    for i, colour in enumerate(("sunGold", "canvasBlue", "paintWhite")):
        m.box(0.8 - i * 0.06, 0.13, 0.5).turn(i * 7 - 5).at(0.1, 2.14 + i * 0.13, 0).paint(colour)
    m.stands(1.6, 0.8)


@here("wash-stand")
def wash_stand(m, v):
    """A jug in a bowl, a towel over the rail, and a looking-glass for whoever wants to know."""
    for x in (-0.4, 0.4):
        for z in (-0.2, 0.2):
            m.box(0.07, 0.78, 0.07).at(x, 0, z).paint("crateDark")
    m.box(0.98, 0.07, 0.54).at(0, 0.78, 0).paint("woodPale")
    m.box(0.86, 0.05, 0.42).at(0, 0.22, 0).paint("crate")
    m.lathe([(0.14, 0), (0.27, 0.14), (0.25, 0.15)], 10).at(-0.1, 0.85, 0.04).paint("porcelain")
    m.lathe([(0.1, 0), (0.14, 0.12), (0.07, 0.26), (0.09, 0.34)], 9).at(-0.1, 0.9, 0.04).paint("wallBlue")
    m.box(0.05, 0.16, 0.05).at(0.05, 1.02, 0.04).paint("wallBlue")
    m.box(0.36, 0.42, 0.05).at(0.24, 0.38, 0.26).paint("clothMustard")
    m.box(0.37, 0.07, 0.06).at(0.24, 0.46, 0.26).paint("paintWhite")
    m.box(0.62, 0.74, 0.05).at(0, 1.3, -0.24).paint("woodPale")
    m.box(0.48, 0.6, 0.05).at(0, 1.37, -0.215).paint("ice")
    m.box(0.12, 0.62, 0.04).tilt(z=24).at(0.06, 1.36, -0.2).paint("sparkWhite")


@here("spare-window", sits="wall")
def spare_window(m, v):
    """The window that the first bed is under, with its curtain drawn half way and a geranium on the sill."""
    m.box(1.5, 1.3, 0.09).at(0, 1.2, 0).paint("paintWhite")
    for x in (-0.33, 0.33):
        m.box(0.58, 1.08, 0.05).at(x, 1.31, 0.05).paint("windowLit").use("window")
    m.box(0.07, 1.2, 0.05).at(0, 1.25, 0.08).paint("paintWhite")
    m.box(1.4, 0.06, 0.05).at(0, 1.84, 0.08).paint("paintWhite")
    m.box(1.7, 0.08, 0.26).at(0, 1.12, 0.12).paint("woodPale")
    m.cylinder(0.025, 1.9, 5).tilt(z=90).at(0.95, 2.62, 0.14).paint("brass")
    for i in range(3):
        m.box(0.17, 1.42, 0.08).at(-0.74 + i * 0.15, 1.18, 0.14 + (i % 2) * 0.04).paint(("sunGold", "clothMustard")[i % 2])
    m.lathe([(0.08, 0), (0.12, 0.16)], 7).at(0.5, 1.2, 0.15).paint("roof")
    m.ball(0.14).at(0.5, 1.32, 0.15).paint("leaves")
    for x, y in ((0.42, 1.52), (0.56, 1.56), (0.52, 1.46)):
        m.ball(0.06).at(x, y, 0.22).paint("canvasRed")


@here("spare-hooks", sits="wall")
def spare_hooks(m, v):
    """Four hooks over the beds with a number each. A coat hangs on three, and on the fourth a pair of slippers, waiting."""
    m.box(7.2, 0.1, 0.06).at(0, 1.94, 0.02).paint("woodPale")
    for i, x in enumerate((-3.1, -1.05, 1.05, 3.1)):
        m.box(0.3, 0.26, 0.04).at(x + 0.52, 2.12, 0.03).paint("paintWhite")
        m.box(0.05, 0.16, 0.03).at(x + 0.52, 2.17, 0.055).paint("inkIndigo")
        m.box(0.05, 0.12, 0.12).at(x + 0.52, 1.86, 0.08).paint("brass")
        if i in (1, 2):
            colour = ("clothNavy", "canvasRed")[i - 1]
            m.box(0.46, 0.82, 0.16).at(x + 0.52, 1.06, 0.12).paint(colour)
            m.box(0.16, 0.12, 0.17).at(x + 0.52, 1.84, 0.12).paint(colour)
        elif i == 3:
            for side in (-0.09, 0.09):
                m.box(0.13, 0.3, 0.09).at(x + 0.52 + side, 1.52, 0.1).paint("sunGold")
