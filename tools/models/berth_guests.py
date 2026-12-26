"""
Who else comes to the guest berth of Lanternquay (task 5.73.9), and what they come in: a
ship of seeds, a barge with a bath in it, a ship that chases rainbows, and the beach
steward of the summer festival. When each is there stands in packages/content/src/guestBerth.ts.
"""

import math

from kit import model
from townsfolk import FRONT, HEAD, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

GROUP = "berth-guests"


def ship(name):
    return model(name, GROUP, sits="water")


def hull(m, colour, inside, rim, wide=1.1, long=2.6):
    """A tubby hull that points to +z, with its deck a little over the water."""
    ring = [(0, 1), (0.72, 0.62), (1, 0.05), (0.94, -0.6), (0.6, -1), (-0.6, -1), (-0.94, -0.6), (-1, 0.05), (-0.72, 0.62)]
    at = lambda s, y: [(x * wide * s, y, z * long * 0.5 * (0.5 + s * 0.5)) for x, z in ring]
    m.loft([at(0.72, -0.35), at(0.95, 0.1), at(1.06, 0.55)]).paint(colour)
    m.loft([at(1.07, 0.55), at(1.07, 0.64)]).paint(rim)
    m.loft([at(0.93, 0.6), at(0.93, 0.66)]).paint(inside)


@ship("seed-ship")
def seed_ship(m, v):
    """Green, with drawers all along it, a sail like a leaf, and things that came up in the damp."""
    hull(m, "clothGreen", "plank", "woodPale")
    for side in (-1, 1):
        for i in range(3):
            m.box(0.05, 0.2, 0.3).at(side * 1.07, 0.26, -0.72 + i * 0.42).paint("woodPale")
            m.ball(0.03, 0).at(side * 1.11, 0.36, -0.72 + i * 0.42).paint("brass")
    m.cylinder(0.05, 2.5, 6, top=0.035).at(0, 0.6, 0.1).paint("trunk")
    # The leaf: two halves, light and dark, folded along the mast.
    for side, colour in ((-1, "springTurf"), (1, "springTurfDark")):
        m.loft([
            [(0, 1.1, 0.16), (side * 0.1, 1.1, 0.12), (0, 1.1, 0.1)],
            [(0, 1.8, 0.2), (side * 0.85, 1.9, 0.06), (0, 1.8, 0.12)],
            [(0, 3.0, 0.14), (side * 0.05, 2.95, 0.12), (0, 3.0, 0.1)],
        ]).paint(colour)
    m.box(1.0, 0.46, 0.34).at(0, 0.66, -0.88).paint("woodPale")
    for i in range(4):
        m.box(0.2, 0.16, 0.03).at(-0.36 + i * 0.24, 0.86, -0.7).paint("plank")
    for i, (x, z, colour) in enumerate(((-0.36, -0.9, "coralYellow"), (0.36, -0.9, "coralPink"), (0.36, 0.56, "coralLavender"))):
        y = 1.12 if i < 2 else 0.66
        m.cylinder(0.12, 0.16, 6, top=0.15).at(x, y, z).paint("roof")
        m.box(0.03, 0.26, 0.03).at(x, y + 0.14, z).paint("leaves")
        m.ball(0.09, 0).at(x, y + 0.44, z).paint(colour)


@ship("bath-barge")
def bath_barge(m, v):
    """A flat barge with a bath on it, full to the brim, a stove pipe, and a towel out to dry."""
    m.box(2.2, 0.7, 2.9).at(0, -0.3, 0).paint("plankDark")
    m.box(2.36, 0.12, 3.06).at(0, 0.38, 0).paint("wallBlue")
    for i in range(6):
        m.box(2.0, 0.03, 0.4).at(0, 0.5, -1.15 + i * 0.46).paint(("woodPale", "plank")[i % 2])
    # The bath, on its feet.
    for x in (-0.34, 0.34):
        for z in (-0.5, 0.7):
            m.ball(0.09, 0).at(x, 0.58, z).paint("brass")
    ring = lambda w, d, y: [(w * math.sin(i / 8 * math.tau), y, 0.1 + d * math.cos(i / 8 * math.tau)) for i in range(8)]
    m.loft([ring(0.42, 0.7, 0.62), ring(0.56, 0.92, 0.9), ring(0.6, 1.0, 1.16)]).paint("porcelain")
    m.loft([ring(0.66, 1.06, 1.14), ring(0.66, 1.06, 1.22)]).paint("paintWhite")
    m.loft([ring(0.54, 0.92, 1.2), ring(0.54, 0.92, 1.235)]).paint("poolTurquoise")
    for x, z, r in ((-0.2, 0.5, 0.17), (0.08, 0.68, 0.2), (0.28, 0.42, 0.14), (-0.3, 0.2, 0.12)):
        m.ball(r, 1).at(x, 1.24, z).paint("cloudWhite")
    m.ball(0.1, 1).at(0.18, 1.3, -0.2).paint("coralYellow")
    m.box(0.08, 0.05, 0.08).at(0.18, 1.36, -0.09).paint("coralOrange")
    # The stove that keeps it warm, and its pipe with a hat on.
    m.box(0.5, 0.5, 0.36).at(-0.66, 0.5, -1.16).paint("iron")
    m.box(0.26, 0.2, 0.04).at(-0.66, 0.6, -0.97).paint("windowLit").use("flame")
    m.cylinder(0.08, 1.5, 6).at(-0.66, 1.0, -1.2).paint("iron")
    m.pyramid(0.34, 0.16, 0.34).at(-0.66, 2.54, -1.2).paint("iron")
    # The line, and the towel.
    for x in (0.2, 0.98):
        m.cylinder(0.03, 1.5, 5).at(x, 0.5, -1.2).paint("woodPale")
    m.box(0.82, 0.02, 0.02).at(0.59, 1.92, -1.2).paint("rope")
    for i in range(4):
        m.box(0.15, 0.7, 0.03).at(0.36 + i * 0.15, 1.22, -1.2).paint(("coralRed", "paintWhite")[i % 2])


@ship("rainbow-ship")
def rainbow_ship(m, v):
    """White and patched, with a sail in six stripes, a long glass on its bow, and a very empty pot."""
    hull(m, "paintWhite", "plank", "brass")
    m.cylinder(0.05, 2.9, 6, top=0.035).at(0, 0.6, 0.0).paint("trunk")
    m.box(1.7, 0.06, 0.06).at(0, 3.1, 0.06).paint("trunk")
    for i, colour in enumerate(("coralRed", "coralOrange", "coralYellow", "springTurf", "canvasBlue", "coralLavender")):
        m.box(1.6 - i * 0.05, 0.3, 0.03).at(0, 2.78 - i * 0.3, 0.1 + 0.02 * math.sin(i)).paint(colour)
    # The glass, always on what lies ahead.
    m.box(0.06, 0.4, 0.06).at(0, 0.66, 0.92).paint("woodPale")
    with m.group() as glass:
        m.cylinder(0.06, 0.3, 7).paint("brass")
        m.cylinder(0.08, 0.3, 7).at(0, 0.3, 0).paint("sunGold")
    glass.tilt(x=62).at(0, 1.08, 0.72)
    m.lathe([(0.16, 0), (0.25, 0.14), (0.2, 0.3), (0.24, 0.34)], 8).at(0.4, 0.66, -0.66).paint("iron")
    m.cylinder(0.18, 0.02, 8).at(0.4, 0.96, -0.66).paint("eye")
    m.box(0.36, 0.3, 0.3).turn(12).at(-0.42, 0.66, -0.78).paint("crate")


@ship("deckchair-skiff")
def deckchair_skiff(m, v):
    """A yellow skiff stacked with folded deckchairs, with one parasol up."""
    hull(m, "coralYellow", "woodPale", "paintWhite")
    for i in range(6):
        with m.group() as chair:
            m.box(0.9, 0.05, 0.05).at(0, 0.0, 0).paint("woodPale")
            m.box(0.72, 0.6, 0.04).at(0, 0.04, 0).paint(("canvasRed", "canvasBlue")[i % 2])
            m.box(0.9, 0.05, 0.05).at(0, 0.64, 0).paint("woodPale")
        chair.tilt(x=-12).at(0, 0.68, -0.95 + i * 0.12)
    m.cylinder(0.04, 1.9, 6).at(0, 0.6, 0.42).paint("paintWhite")
    for i in range(8):
        a, b = i / 8 * math.tau, (i + 1) / 8 * math.tau
        r = 0.95
        m.loft([
            [(r * math.sin(a), 2.12, 0.42 + r * math.cos(a)), (r * math.sin(b), 2.12, 0.42 + r * math.cos(b)), (0, 2.12, 0.42)],
            [(0.03 * math.sin(a), 2.55, 0.42 + 0.03 * math.cos(a)), (0.03 * math.sin(b), 2.55, 0.42 + 0.03 * math.cos(b)), (0, 2.55, 0.42)],
        ]).paint(("canvasRed", "paintWhite")[i % 2])
    m.ball(0.16, 1).at(-0.4, 0.78, 0.5).paint("coralRed")


# --- Those who came in them -----------------------------------------------------------


@townsperson("zinnia")
def zinnia(m, v):
    """Zinnia Sorrel, of the ship of seeds: an apron all pockets, and a sprig in every one."""
    legs(m, "clothMustard", "bootLeatherDark")
    body(m, "clothGreen", width=0.52, depth=0.3, belt="rope")
    m.box(0.46, 0.72, 0.05).at(0, 0.34, 0.18).paint("canvas")
    for i, (x, y) in enumerate(((-0.12, 0.44), (0.12, 0.44), (-0.12, 0.7), (0.12, 0.7))):
        m.box(0.17, 0.15, 0.03).at(x, y, 0.21).paint("woodPale")
        m.box(0.03, 0.12, 0.03).at(x, y + 0.13, 0.21).paint("leaves")
        m.ball(0.04, 0).at(x, y + 0.27, 0.22).paint(("coralPink", "coralYellow", "paintWhite", "coralLavender")[i])
    arm(m, -1, "clothGreen", "skinTan", forward=24, bend=46)
    hand = arm(m, 1, "clothGreen", "skinTan", forward=34, bend=60)
    with hand:
        m.box(0.14, 0.18, 0.05).at(0, -0.5, 0.06).paint("lampPaper")


@head_of("zinnia")
def zinnia_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairBrown", height=0.12, back=0.34)
    # A hat of straw that something has begun to grow on.
    m.cylinder(0.4, 0.04, 10).at(0, HEAD - 0.03, 0).paint("wheat")
    m.lathe([(0.23, 0), (0.2, 0.15), (0.1, 0.19)], 9).at(0, HEAD, 0).paint("wheat")
    m.cylinder(0.24, 0.05, 9).at(0, HEAD + 0.01, 0).paint("clothGreen")
    for x, z in ((0.16, 0.12), (0.22, 0.02), (0.1, 0.2)):
        m.box(0.03, 0.13, 0.03).at(x, HEAD + 0.03, z).paint("leavesLight")
        m.ball(0.04, 0).at(x, HEAD + 0.18, z).paint("blossom")
    m.box(0.16, 0.04, 0.03).at(0, 0.1, FRONT).paint("blush")


@townsperson("waldemar")
def waldemar(m, v):
    """Waldemar Suds, of the barge with the bath: a striped bathing suit, a towel, and rubber boots."""
    legs(m, "skinLight", "coralYellow")
    body(m, "paintWhite", width=0.56, depth=0.34)
    for i in range(3):
        m.box(0.575, 0.09, 0.355).at(0, 0.56 + i * 0.2, 0).paint("canvasBlue")
    m.box(0.62, 0.12, 0.4).at(0, 1.18, 0).paint("coralRed")
    for x in (-0.2, 0.2):
        m.box(0.15, 0.5, 0.05).at(x, 0.72, 0.2).paint("coralRed")
    arm(m, -1, "paintWhite", "skinLight", forward=12, bend=20)
    hand = arm(m, 1, "paintWhite", "skinLight", forward=30, bend=70)
    with hand:
        m.cylinder(0.025, 0.6, 5).at(0, -0.72, 0.05).paint("woodPale")
        m.box(0.12, 0.1, 0.2).at(0, -0.82, 0.05).paint("wheat")


@head_of("waldemar")
def waldemar_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    beard(m, "hairGrey", length=0.24)
    # A bathing cap, and some foam that he has not been told of.
    m.box(HEAD + 0.06, 0.2, 0.48).at(0, HEAD - 0.1, 0).paint("canvasBlue")
    m.box(HEAD - 0.06, 0.07, 0.36).at(0, HEAD + 0.1, 0).paint("canvasBlue")
    m.box(HEAD + 0.08, 0.04, 0.5).at(0, HEAD - 0.12, 0).paint("paintWhite")
    for x, r in ((-0.12, 0.09), (0.0, 0.07), (0.1, 0.05)):
        m.ball(r, 1).at(x, HEAD + 0.2, 0.04).paint("cloudWhite")


@townsperson("rosalba")
def rosalba(m, v):
    """Rosalba Arc, who chases rainbows: a long coat that was white, a scarf of six colours, wet through."""
    legs(m, "clothNavy", "bootLeather")
    body(m, "paintWhite", width=0.52, depth=0.32, belt="bootLeather")
    m.box(0.56, 0.42, 0.36).at(0, 0.22, 0).paint("paintWhite")
    for i, colour in enumerate(("coralRed", "coralOrange", "coralYellow", "springTurf", "canvasBlue", "coralLavender")):
        m.box(0.15, 0.1, 0.05).at(0.14, 1.08 - i * 0.1, 0.19).paint(colour)
    m.box(0.5, 0.11, 0.38).at(0, 1.16, 0).paint("coralRed")
    arm(m, -1, "paintWhite", "skinDark", forward=20, bend=30)
    hand = arm(m, 1, "paintWhite", "skinDark", forward=40, bend=74)
    with hand:
        m.cylinder(0.05, 0.36, 7).at(0, -0.72, 0.05).paint("brass")


@head_of("rosalba")
def rosalba_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairDark", height=0.12, back=0.36)
    m.box(HEAD + 0.12, 0.08, 0.56).at(0, HEAD - 0.02, 0).paint("clothNavy")
    m.box(HEAD - 0.04, 0.2, 0.4).at(0, HEAD + 0.06, 0).paint("clothNavy")
    m.box(HEAD - 0.02, 0.05, 0.42).at(0, HEAD + 0.07, 0).paint("sunGold")
    m.box(0.16, 0.04, 0.03).at(0, 0.1, FRONT).paint("blush")


@townsperson("lionel")
def lionel(m, v):
    """Lionel Lull, beach steward: shorts, a shirt with palms on it, a whistle he has never blown."""
    legs(m, "canvasBlue", "woodPale")
    body(m, "coralOrange", width=0.54, depth=0.32, belt="paintWhite")
    for x, y in ((-0.15, 0.62), (0.14, 0.74), (-0.1, 0.92), (0.16, 1.0)):
        m.box(0.09, 0.09, 0.03).at(x, y, 0.16).paint("palmLeaf")
    m.box(0.03, 0.2, 0.03).at(0, 0.98, 0.17).paint("rope")
    m.box(0.09, 0.07, 0.06).at(0, 0.92, 0.18).paint("fishSilver")
    arm(m, -1, "coralOrange", "skinMid", forward=16, bend=30)
    arm(m, 1, "coralOrange", "skinMid", forward=26, bend=60)


@head_of("lionel")
def lionel_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairBlond", height=0.13, back=0.24)
    m.box(HEAD + 0.06, 0.07, 0.5).at(0, HEAD - 0.03, 0.02).paint("coralRed")
    m.box(HEAD - 0.06, 0.05, 0.26).at(0, HEAD - 0.05, 0.36).paint("coralRed")
    m.box(0.08, 0.06, 0.03).at(0, 0.18, FRONT + 0.01).paint("paintWhite")
    m.box(0.16, 0.04, 0.03).at(0, 0.1, FRONT).paint("blush")
