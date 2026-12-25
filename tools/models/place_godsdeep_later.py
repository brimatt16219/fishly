"""
The later rooms of the Godsdeep (task 5.27): the inn in the after-cabin of Soundings, the
Draught at the foot of the blanket, the Dormitory with its sleepers, and Number Eight at
the end of it. Outlines are in godsdeepInsides.json, and what stands where in
packages/content/src/insides/godsdeepLater.ts.
"""

import math

from insides import THICK, boards
from place_godsdeep import rope
from place_godsdeep_ledges import bedrock, cliff, curtain, shell, thing


def panels(main, light, dark, cap, every=2.4):
    """Planed boards to the height of a hand, plaster over them, and a rail between."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(main)
        m.box(wide, 0.16, THICK + 0.1).at(0, high, -THICK / 2).paint(cap)
        m.box(long, 1.1, 0.08).at(0, 0, 0.04).paint(dark)
        m.box(long, 0.1, 0.16).at(0, 1.1, 0.08).paint(cap)
        count = max(1, round(long / every))
        for i in range(count + 1):
            m.box(0.16, high, 0.16).at(-long / 2 + i * long / count, 0, 0.08).paint(light)

    return face


shell(
    "sound-bunks",
    boards(("wreckDeck", "wreckDeckDark", "wreckDeck", "woodPale"), wide=0.7, along="x", gap=0.05),
    panels("wallBlue", "wreckDeck", "wreckHull", "brass"),
    stub="wreckHull",
    under="wreckTar",
)
shell(
    "deep-draught",
    bedrock(("deepEdge", "deepStoneLight", "deepStoneLight"), 2.4),
    cliff("deepStoneLight", "deepEdge", "deepStone", "iceSheet", specks=("spongeGlow", "iceSheet")),
    stub="deepEdge",
    under="deepStone",
    rim="iceSheet",
)
shell(
    "deep-dormitory",
    bedrock(("tableStone", "blanketBlueDark", "tableStone"), 2.2, 0.24),
    curtain("blanketBlueDark", "blanketBlue", "inkStone", "brass", 2.0),
    stub="blanketBlue",
    under="inkDark",
)
shell(
    "deep-eight",
    boards(("woodPale", "plank", "woodPale"), wide=0.5, along="z", gap=0.03),
    panels("ivoryWarm", "paintWhite", "clothGrey", "paintWhite", 1.8),
    stub="clothGrey",
    under="plankDark",
)


# --- The inn -----------------------------------------------------------------------------

SPREADS = (("canvasBlue", "paintWhite"), ("canvasRed", "ivoryWarm"), ("clothTeal", "sunGold"), ("clothPurple", "wallPink"))


@thing("sound-bunk", 4)
def bunk(m, v):
    """A bunk that hangs from one bolt by four ropes, and so is level whatever the sea does. Its head is at -z."""
    cover, band = SPREADS[v]
    m.box(2.2, 0.06, 2.3).paint("blanketBlueLight")
    for s in (-1, 1):
        m.box(0.14, 3.0, 0.14).at(s * 1.0, 0, -1.0).paint("wreckTar")
    m.box(2.3, 0.16, 0.18).at(0, 2.9, -1.0).paint("wreckTar")
    m.box(0.18, 0.16, 1.3).at(0, 2.9, -0.5).paint("wreckTar")
    m.ball(0.14, 1).at(0, 2.7, 0).paint("brass")
    for x in (-0.62, 0.62):
        for z in (-0.98, 0.98):
            rope(m, 0, 2.72, 0, x, 0.8, z, 0.05)
    m.box(1.34, 0.24, 2.1).at(0, 0.5, 0).paint("wreckDeck")
    m.box(1.18, 0.16, 1.96).at(0, 0.7, 0).paint("paintWhite")
    m.box(1.24, 0.12, 1.36).at(0, 0.8, 0.3).paint(cover)
    m.box(1.26, 0.04, 0.24).at(0, 0.91, -0.28).paint(band)
    m.box(0.8, 0.18, 0.4).at(0, 0.84, -0.72).paint("pillowWhite")
    # The bubble of a level, let into the side. It is in the middle.
    m.box(0.36, 0.1, 0.04).at(0, 0.58, 1.06).paint("glassGreen")
    m.box(0.08, 0.06, 0.05).at(0, 0.6, 1.07).paint("sparkWhite")
    m.stands(2.0, 2.2)


@thing("sound-stove")
def stove(m, v):
    """A small stove on three legs, with four irons on it and four warm bricks under it."""
    for a in range(3):
        m.box(0.1, 0.4, 0.1).at(0.4 * math.sin(a * 2.1), 0, 0.4 * math.cos(a * 2.1)).paint("iron")
    m.lathe([(0.4, 0.34), (0.56, 0.5), (0.56, 1.1), (0.46, 1.24)], 9).paint("iron")
    m.lathe([(0.6, 0.7), (0.6, 0.8)], 9).paint("brass")
    m.box(0.36, 0.26, 0.1).at(0, 0.62, 0.52).paint("emberGold").use("flame")
    for i in range(4):
        x, z = 0.26 * math.cos(i * 1.57 + 0.7), 0.26 * math.sin(i * 1.57 + 0.7)
        m.box(0.2, 0.1, 0.24).at(x, 1.24, z).paint("clothGrey")
        m.box(0.05, 0.12, 0.2).at(x, 1.34, z).paint("woodPale")
        m.box(0.3, 0.14, 0.2).at(-0.5 + i * 0.33, 0, 0.72).paint("kilnBrick")
    m.box(0.22, 2.2, 0.22).at(0, 1.3, -0.4).paint("iron")
    m.light(0, 0.9, 0.7)
    m.stands(1.2, 1.2)


# --- The Draught --------------------------------------------------------------------------


@thing("deep-hem", 2)
def hem(m, v):
    """Ten metres of the foot of his blanket, higher than a house at the back, its red stitches along the edge."""
    a, b = ("blanketBlue", "blanketBlueLight") if v == 0 else ("blanketBlueLight", "blanketBlue")
    for k in range(4):
        x = -3.75 + k * 2.5
        lift = (0.25, 0.7, 0.4, 0.8)[(k + v) % 4]
        w = 1.24
        m.loft([
            [(x - w, 0.3 + lift, 2.3), (x + w, 0.3 + lift, 2.3), (x + w, 1.0 + lift, 2.4), (x - w, 1.0 + lift, 2.4)],
            [(x - w, 1.4 + lift, 0.6), (x + w, 1.4 + lift, 0.6), (x + w, 2.9 + lift, 1.0), (x - w, 2.9 + lift, 1.0)],
            [(x - w, 2.4, -2.4), (x + w, 2.4, -2.4), (x + w, 6.4, -1.8), (x - w, 6.4, -1.8)],
        ]).paint((a, b)[k % 2])
        for i in range(2):
            m.box(0.7, 0.16, 0.12).at(x - 0.6 + i * 1.2, 0.6 + lift, 2.42).paint("canvasRed")
    # Where it comes from: under there it is as white as a morning.
    m.box(9.8, 0.16, 0.4).at(0, 0, 1.7).paint("sparkAqua").use("flame")
    m.box(9.8, 1.6, 0.3).at(0, 0, 0.9).paint("lampSky")
    m.stands(10.0, 4.8)


@thing("deep-pin-out", sits="free")
def pin_out(m, v):
    """A safety pin as long as a person, sprung open, on its back."""
    m.box(0.5, 0.08, 1.9).at(0, 0, 0).paint("deepStoneLight")
    m.box(0.12, 0.12, 1.8).at(-0.3, 0.08, 0).paint("brass")
    m.box(0.1, 0.1, 1.7).tilt(x=-26).at(0.3, 0.44, 0.1).paint("choirGoldPale")
    m.lathe([(0.24, 0), (0.24, 0.12)], 8).tilt(z=90).at(0.1, 0.24, -0.86).paint("brass")
    m.box(0.8, 0.3, 0.3).at(-0.1, 0.06, 0.94).paint("coralMagenta")


@thing("deep-pin-in", sits="free")
def pin_in(m, v):
    """The same one driven home through the hem, with only its head and a bar to be seen."""
    m.box(1.7, 0.18, 0.18).at(0, 0.7, -0.5).paint("brass")
    m.box(1.7, 0.14, 0.14).at(0, 1.06, -0.46).paint("choirGoldPale")
    m.box(0.44, 0.74, 0.36).at(0.9, 0.56, -0.5).paint("coralMagenta")
    m.lathe([(0.3, 0), (0.3, 0.16)], 8).tilt(x=90).at(-0.9, 0.94, -0.44).paint("brass")
    m.box(2.6, 0.7, 0.5).at(0, 0, -0.9).paint("blanketBlueLight")


# --- The Dormitory -------------------------------------------------------------------------


@thing("deep-sleeper", 3)
def sleeper(m, v):
    """An anglerfish as large as a rowing boat, asleep on a mattress, a blanket up to its chin. It faces +z; its light is another model."""
    skin, light, cover, band = (
        ("clothPurple", "wallPink", "blanketBlue", "paintWhite"),
        ("clothTeal", "poolMint", "canvasRed", "ivoryWarm"),
        ("boxWood", "boxWoodLight", "clothGreen", "sunGold"),
    )[v]
    m.box(3.5, 0.4, 5.6).paint("pillowShade")
    m.box(3.3, 0.16, 5.4).at(0, 0.36, 0).paint("pillowWhite")
    ring = lambda z, w, low, high: [(-w, low, z), (w, low, z), (w * 0.86, high, z), (-w * 0.86, high, z)]
    m.loft([ring(-2.3, 0.3, 0.7, 1.0), ring(-1.2, 1.0, 0.5, 1.7), ring(0.4, 1.4, 0.5, 2.3), ring(1.5, 1.4, 0.5, 2.2), ring(2.3, 1.0, 0.6, 1.5)]).paint(skin)
    m.loft([ring(-1.9, 0.96, 0.44, 1.5), ring(-0.9, 1.4, 0.44, 2.0), ring(0.5, 1.62, 0.44, 2.48), ring(0.9, 1.62, 0.44, 2.5)]).paint(cover)
    m.loft([ring(0.84, 1.66, 0.44, 2.54), ring(1.16, 1.66, 0.44, 2.54)]).paint(band)
    # Its tail does not fit in.
    m.loft([[(-0.14, 0.7, -2.2), (0.14, 0.7, -2.2), (0.1, 1.1, -2.2), (-0.1, 1.1, -2.2)], [(-0.08, 0.4, -3.2), (0.08, 0.4, -3.2), (0.06, 1.9, -3.2), (-0.06, 1.9, -3.2)]]).paint(light)
    # A mouth like a drawer, that stands open a little, and teeth which it has not brushed.
    m.box(1.9, 0.26, 0.5).at(0, 0.66, 2.3).paint(light)
    m.box(1.7, 0.2, 0.1).at(0, 0.92, 2.32).paint("inkRed")
    for i in range(6):
        m.box(0.12, 0.2 if i % 2 else 0.3, 0.1).at(-0.7 + i * 0.28, 0.9, 2.5).paint("ivoryLight")
    for s in (-1, 1):
        # Shut.
        m.box(0.5, 0.1, 0.12).tilt(z=s * 12).at(s * 0.62, 1.52, 2.24).paint("eye")
        m.box(0.44, 0.08, 0.1).tilt(z=s * 12).at(s * 0.62, 1.66, 2.16).paint(light)
        m.loft([[(s * 1.3, 0.7, 1.3), (s * 1.3, 1.1, 1.3), (s * 1.3, 1.1, 1.7), (s * 1.3, 0.7, 1.7)], [(s * 2.0, 0.5, 1.1), (s * 2.0, 1.2, 1.1), (s * 2.0, 1.2, 1.3), (s * 2.0, 0.5, 1.3)]]).paint(light)
    # The rod on its forehead.
    rope(m, 0, 2.1, 1.7, 0, 3.4, 2.0, 0.1, skin)
    rope(m, 0, 3.4, 2.0, 0, 3.5, 2.9, 0.08, skin)
    # Slippers, two, though it has no feet.
    for s in (-1, 1):
        m.box(0.24, 0.16, 0.5).at(1.5 + s * 0.16, 0, 3.0).paint(band)
    m.stands(3.6, 5.8)


@thing("deep-night-lamp", sits="free")
def night_lamp(m, v):
    """What hangs on the rod of a sleeper: it burns as long as it snores."""
    m.lathe([(0.06, -0.62), (0.34, -0.44), (0.36, -0.16), (0.1, 0.0)], 8).paint("lampYellow").use("flame")
    m.lathe([(0.14, -0.06), (0.14, 0.04)], 8).paint("brass")


@thing("deep-mat", sits="free")
def mat(m, v):
    """A door mat of felt. It has been wiped on very quietly."""
    m.box(2.6, 0.06, 1.4).paint("clothGrey")
    m.box(2.3, 0.07, 1.1).paint("dustWhite")
    for i in range(4):
        m.box(0.3, 0.08, 0.12).at(-0.75 + i * 0.5, 0, 0).paint("clothTeal")


# --- Number Eight ---------------------------------------------------------------------------


@thing("deep-tidy-bed")
def tidy_bed(m, v):
    """A narrow bed, made with a ruler, on which nobody has ever slept. Its head is at -z."""
    m.box(1.3, 0.4, 2.7).at(0, 0.14, 0).paint("woodPale")
    m.box(1.2, 0.22, 2.6).at(0, 0.5, 0).paint("paintWhite")
    m.box(1.26, 0.1, 1.7).at(0, 0.66, 0.42).paint("clothGrey")
    for x in (-0.4, 0, 0.4):
        m.box(0.03, 0.02, 1.7).at(x, 0.76, 0.42).paint("paintWhite")
    m.box(0.9, 0.16, 0.44).at(0, 0.72, -0.94).paint("pillowWhite")
    m.box(1.4, 1.2, 0.12).at(0, 0, -1.36).paint("woodPale")
    m.box(1.4, 0.8, 0.12).at(0, 0, 1.36).paint("woodPale")
    # Ear flaps, and a mask, laid out.
    m.box(0.3, 0.05, 0.12).at(0.2, 0.88, -0.9).paint("clothNavy")
    for s in (-1, 1):
        m.box(0.12, 0.05, 0.28).at(-0.86 + s * 0.09, 0, 0.7).paint("clothPurple")
    m.stands(1.4, 2.8)


@thing("deep-tidy-desk")
def tidy_desk(m, v):
    """A desk: forty envelopes in a rack, a pencil for each day, an hourglass on its side, and a clock with its hands tied."""
    for x in (-1.0, 1.0):
        for z in (-0.4, 0.4):
            m.box(0.12, 1.1, 0.12).at(x, 0, z).paint("plankDark")
    m.box(2.3, 0.12, 1.1).at(0, 1.08, 0).paint("woodPale")
    m.box(0.8, 0.26, 0.9).at(0.6, 0.8, 0).paint("plank")
    m.box(0.7, 0.03, 0.5).at(0, 1.2, 0.16).paint("paintWhite")
    for i in range(3):
        m.box(0.44, 0.03, 0.03).at(0, 1.24, 0.02 + i * 0.13).paint("inkIndigo")
    for i in range(7):
        m.box(0.05, 0.3, 0.42).at(-1.0 + i * 0.08, 1.2, -0.2).paint(("paintWhite", "ivoryWarm")[i % 2])
        m.box(0.03, 0.3, 0.03).at(0.52 + i * 0.07, 1.2, -0.36).paint("mapleOrange")
    m.lathe([(0.24, 0), (0.24, 0.16)], 9).tilt(x=90).at(0.86, 1.46, -0.16).paint("brass")
    m.lathe([(0.2, 0), (0.2, 0.02)], 9).tilt(x=90).at(0.86, 1.46, 0.01).paint("paintWhite")
    m.box(0.42, 0.05, 0.04).tilt(z=20).at(0.86, 1.44, 0.03).paint("canvasRed")
    # The chair is pushed in.
    m.box(0.6, 0.08, 0.5).at(0, 0.6, 0.62).paint("clothGrey")
    m.box(0.6, 0.6, 0.08).at(0, 0.7, 0.88).paint("plankDark")
    for x in (-0.24, 0.24):
        m.box(0.08, 0.6, 0.08).at(x, 0, 0.84).paint("plankDark")
    m.stands(2.3, 1.8)


@thing("deep-wool-jars")
def wool_jars(m, v):
    """A shelf of wool for the ears, in jars, by size. The largest is for the whole head."""
    m.box(2.0, 1.9, 0.12).at(0, 0, -0.26).paint("plankDark")
    for k, y in enumerate((0.1, 0.72, 1.34)):
        m.box(2.0, 0.08, 0.56).at(0, y, 0).paint("woodPale")
        count = (3, 3, 5)[k]
        for i in range(count):
            r = (0.26, 0.19, 0.12)[k]
            x = (i - (count - 1) / 2) * 1.8 / count
            m.lathe([(r, 0), (r, r * 1.5)], 7).at(x, y + 0.08, 0).paint(("wallPink", "paintWhite", "wallBlue")[i % 3])
            m.lathe([(r * 0.8, 0), (r * 0.8, 0.07)], 7).at(x, y + 0.08 + r * 1.5, 0).paint("brass")
    m.stands(2.0, 0.7)


@thing("deep-notes", sits="wall")
def notes(m, v):
    """Four notes in a row, each with its complaint drawn on it, and beside them a hook where shears hung."""
    m.box(3.4, 1.5, 0.06).at(0, 0, 0.03).paint("clothGrey")
    for i in range(4):
        x = -1.25 + i * 0.68
        m.box(0.56, 0.8, 0.04).at(x, 0.4, 0.08).paint("paintWhite")
        m.box(0.09, 0.09, 0.08).at(x, 1.14, 0.1).paint("canvasRed")
        for k in range(2):
            m.box(0.4 - 0.1 * k, 0.04, 0.02).at(x, 0.58 - k * 0.1, 0.11).paint("inkIndigo")
    m.ball(0.12, 1).at(-1.25, 0.92, 0.12).paint("sunGold")
    m.lathe([(0.02, 0.3), (0.1, 0.1), (0.06, 0)], 6).at(-0.57, 0.78, 0.12).paint("paneBlue")
    m.lathe([(0.15, 0), (0.1, 0.18), (0.03, 0.26)], 7).at(0.11, 0.78, 0.12).paint("brass")
    for k in range(3):
        m.box(0.16 - k * 0.03, 0.05, 0.03).at(0.72 + k * 0.08, 0.76 + k * 0.11, 0.12).paint("clothPurple")
    m.box(0.06, 0.06, 0.2).at(1.46, 1.0, 0.12).paint("iron")
    for s in (-1, 1):
        m.box(0.05, 0.6, 0.02).tilt(z=s * 9).at(1.46 + s * 0.04, 0.36, 0.065).paint("dustWhite")


@thing("deep-knee-rug", sits="free")
def knee_rug(m, v):
    """A blanket over somebody's knees, tucked in at both sides. It lies about whoever sits there, and faces as they do."""
    m.loft([
        [(-0.42, 0.42, -0.1), (0.42, 0.42, -0.1), (0.36, 0.66, -0.06), (-0.36, 0.66, -0.06)],
        [(-0.42, 0.34, 0.5), (0.42, 0.34, 0.5), (0.34, 0.62, 0.44), (-0.34, 0.62, 0.44)],
        [(-0.46, 0.04, 0.6), (0.46, 0.04, 0.6), (0.4, 0.1, 0.52), (-0.4, 0.1, 0.52)],
    ]).paint("canvasRed")
    for x in (-0.2, 0.06, 0.3):
        m.box(0.07, 0.03, 0.5).at(x, 0.65, 0.2).paint("sunGold")
    m.box(0.8, 0.05, 0.08).at(0, 0.64, 0.38).paint("ivoryWarm")
