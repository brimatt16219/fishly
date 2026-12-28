"""
The reading room of the Lending Rocks and its first five books (task 5.12), with Eugenia Vellum.

The outlines are game data in packages/content/src/insides/lendingInsides.json; what stands where
is in lendingInsides.ts beside it. Every book has one hue, one other colour that breaks it, and one
great thing at its back to look at.
"""

import math

from insides import THICK, Room, boards, tiles
from kit import model
from townsfolk import FRONT, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

LENDING = "inside-lending"
#: The covers of the five, in the order of their shelves, and what is stamped on them.
COVERS = (("oddRose", "inkIndigo"), ("slateViolet", "lampYellow"), ("feltRed", "porcelain"), ("mapleGold", "lampSky"), ("ivoryLight", "paintRed"))


def lending(name, variants=1, sits="ground"):
    return model(name, LENDING, variants=variants, sits=sits)


def room(name):
    return Room("lendingInsides.json", name, LENDING)


def page(paper, foot, cap, marks=None):
    """A wall that is the page of a book: a border, and `marks(m, long, high, edge)` for what is printed on it."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(paper)
        m.box(long, 0.34, 0.08).at(0, 0, 0.04).paint(foot)
        m.box(wide, 0.12, THICK + 0.08).at(0, high, -THICK / 2).paint(cap)
        if marks and long > 1.6:
            marks(m, long, high, edge)

    return face


# --- The reading room -------------------------------------------------------------------

BOOKS = ("canvasRed", "canvasBlue", "clothMustard", "steamGreen", "clothPurple", "bootLeather", "clothTeal", "ivoryDark")


def cases(m, long, high, edge):
    """Bookcases to the ceiling: rows of backs, in blocks of a few each."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("steamDark")
    m.box(wide, 0.16, THICK + 0.16).at(0, high, -THICK / 2).paint("boxWoodLight")
    m.box(long, 0.3, 0.24).at(0, 0, 0.12).paint("boxWoodDark")
    count = max(1, round(long / 1.9))
    each = long / count
    for i in range(count + 1):
        x = max(-long / 2 + 0.08, min(long / 2 - 0.08, -long / 2 + i * each))
        m.box(0.16, high, 0.26).at(x, 0, 0.13).paint("boxWood")
    for j in range(4):
        y = 0.3 + j * 0.8
        if j:
            m.box(long, 0.08, 0.24).at(0, y, 0.12).paint("boxWood")
        for i in range(count):
            left, k = -long / 2 + i * each + 0.14, 0
            while left < -long / 2 + (i + 1) * each - 0.4:
                w = 0.24 + 0.12 * ((i * 5 + j * 3 + k) % 3)
                h = 0.5 + 0.07 * ((i + j * 2 + k * 3) % 3)
                m.box(w - 0.03, h, 0.16).at(left + w / 2, y + 0.08, 0.1).paint(BOOKS[(i * 3 + j * 5 + k * 2 + edge.way) % len(BOOKS)])
                left += w
                k += 1


reading = room("lending-room")
reading.floor(boards(("boxWood", "boxWoodLight", "boxWood", "boxWoodDark"), gap=0.0), stub="boxWoodDark")
reading.walls(cases)


@lending("lending-desk")
def lending_desk(m, v):
    """A counter too high to lean on, with a bell one is not to ring, a stamp, and cards in a box."""
    m.box(2.2, 1.0, 0.8).paint("steamGreen")
    m.box(2.0, 0.72, 0.04).at(0, 0.14, 0.41).paint("steamDark")
    m.box(2.4, 0.1, 1.0).at(0, 1.0, 0).paint("boxWoodLight")
    m.cylinder(0.13, 0.05, 8).at(-0.8, 1.1, 0.2).paint("boxWoodDark")
    m.ball(0.11).at(-0.8, 1.13, 0.2).paint("brass")
    m.box(0.5, 0.16, 0.3).at(0.7, 1.1, 0.1).paint("boxWood")
    for i in range(4):
        m.box(0.4, 0.16, 0.03).at(0.7, 1.16 + (i % 2) * 0.03, 0.02 + i * 0.06).paint(("paintWhite", "canvas")[i % 2])
    m.box(0.5, 0.03, 0.36).turn(8).at(-0.1, 1.1, 0.1).paint("paintWhite")
    m.cylinder(0.05, 0.2, 6).at(0.24, 1.1, 0.22).paint("feltRed")
    m.box(0.14, 0.05, 0.1).at(0.24, 1.1, 0.22).paint("boxWoodDark")
    m.stands(2.3, 0.9)


@lending("lending-lectern")
def lending_lectern(m, v):
    """The lectern: a brass pelican with its wings spread, for a book to lie on."""
    m.cylinder(0.5, 0.14, 8).paint("boxWoodDark")
    m.cylinder(0.38, 0.14, 8).at(0, 0.14, 0).paint("boxWood")
    m.cylinder(0.1, 0.7, 7).at(0, 0.28, 0).paint("brass")
    m.ball(0.2).scale(1, 1.1, 0.9).at(0, 0.7, 0).paint("crownGold")
    m.box(0.12, 0.3, 0.12).at(0, 0.9, 0.18).paint("crownGold")
    m.box(0.1, 0.1, 0.36).tilt(x=24).at(0, 1.06, 0.36).paint("crownGoldLight")
    for side in (-1, 1):
        m.box(0.62, 0.08, 0.5).tilt(z=side * 14).at(side * 0.34, 1.0, -0.06).paint("crownGoldLight")
        m.box(0.3, 0.07, 0.36).tilt(z=side * 20).at(side * 0.7, 1.09, -0.06).paint("crownGold")
    m.stands(0.9)


@lending("lending-book", variants=5, sits="free")
def lending_book(m, v):
    """The book in hand, open on the lectern, in its own colours; the page lays it 1.2 up."""
    cover, mark = COVERS[v]
    with m.group() as book:
        for side in (-1, 1):
            m.box(0.62, 0.05, 0.78).tilt(z=side * 9).at(side * 0.31, 0, 0).paint(cover)
            m.box(0.56, 0.08, 0.7).tilt(z=side * 9).at(side * 0.3, 0.05, 0).paint("paintWhite")
            for k in range(3):
                m.box(0.4, 0.02, 0.05).tilt(z=side * 9).at(side * 0.3, 0.135, -0.2 + k * 0.16).paint(mark)
    book.tilt(x=16)


@lending("lending-box")
def lending_box(m, v):
    """The box for returns, with a brass flap that people find satisfying."""
    m.box(1.1, 1.25, 0.8).paint("steamGreen")
    m.box(1.2, 0.12, 0.9).at(0, 1.25, 0).paint("boxWoodLight")
    m.box(1.2, 0.14, 0.9).paint("boxWoodDark")
    m.box(0.8, 0.3, 0.06).at(0, 0.8, 0.42).paint("brass")
    m.box(0.66, 0.07, 0.08).at(0, 0.8, 0.44).paint("eye")
    m.box(0.76, 0.24, 0.03).at(0, 0.38, 0.41).paint("paintWhite")
    for i in range(6):
        m.box(0.07, 0.12, 0.02).at(-0.28 + i * 0.112, 0.44, 0.43).paint("inkIndigo")
    m.stands(1.1, 0.8)


@lending("lending-rug")
def lending_rug(m, v):
    """A round rug worn through where everybody stands."""
    m.cylinder(1.9, 0.04, 16).paint("feltRed")
    m.cylinder(1.6, 0.05, 16).paint("clothMustard")
    m.cylinder(1.45, 0.06, 16).paint("feltRed")
    m.cylinder(0.6, 0.07, 10).at(0, 0, -0.1).paint("dyeShade")
    m.stands()


@lending("lending-ladder")
def lending_ladder(m, v):
    """A library ladder, a rung higher than the shelves."""
    with m.group() as ladder:
        for x in (-0.4, 0.4):
            m.box(0.1, 4.3, 0.1).at(x, 0, 0).paint("boxWoodLight")
        for i in range(9):
            m.box(0.8, 0.07, 0.16).at(0, 0.36 + i * 0.45, 0).paint("boxWood")
    ladder.tilt(x=-13).at(0, 0, 0.6)
    for x in (-0.4, 0.4):
        m.cylinder(0.1, 0.08, 7).tilt(x=90).at(x, 0.1, 0.66).paint("brass")
    m.stands(0.9, 0.5, 0, 0.4)


@lending("lending-register")
def lending_register(m, v):
    """The old register: a book as thick as a loaf, chained to its table."""
    m.box(1.4, 0.08, 0.9).at(0, 0.8, 0).paint("boxWoodLight")
    for x in (-0.6, 0.6):
        for z in (-0.35, 0.35):
            m.box(0.1, 0.8, 0.1).at(x, 0, z).paint("boxWoodDark")
    m.box(0.9, 0.06, 0.66).at(0, 0.88, 0).paint("bootLeatherDark")
    m.box(0.82, 0.22, 0.58).at(0.02, 0.94, 0).paint("boneOld")
    m.box(0.9, 0.05, 0.66).at(0, 1.16, 0).paint("bootLeather")
    for z in (-0.22, 0.22):
        m.box(0.94, 0.38, 0.06).at(-0.01, 0.86, z).paint("brass")
    for i in range(4):
        m.box(0.06, 0.1, 0.06).at(0.5 + i * 0.05, 0.84 - i * 0.14, 0.38).paint("iron")
    m.stands(1.4, 0.9)


@lending("lending-lamp")
def lending_lamp(m, v):
    """A standard lamp with a green shade."""
    m.cylinder(0.26, 0.08, 8).paint("brass")
    m.cylinder(0.05, 1.7, 6).paint("brass")
    m.ball(0.12).at(0, 1.6, 0).paint("lantern").use("lamp")
    m.cylinder(0.42, 0.34, 9, 0.18).at(0, 1.66, 0).paint("glassGreen")
    m.light(0, 1.6, 0)
    m.stands(0.4)


@lending("lending-shelf", variants=5)
def lending_shelf(m, v):
    """A stand of its own for one of the five: it shows its cover, with a card under it and a lamp over it."""
    cover, mark = COVERS[v]
    m.box(1.7, 0.9, 0.6).paint("boxWood")
    m.box(1.8, 0.1, 0.7).at(0, 0.9, 0).paint("boxWoodLight")
    m.box(1.8, 0.14, 0.7).paint("boxWoodDark")
    m.box(0.8, 0.3, 0.03).at(0, 0.42, 0.31).paint("paintWhite")
    for i in range(v + 1):
        m.box(0.07, 0.16, 0.02).at(-0.05 * v + i * 0.11, 0.49, 0.33).paint("inkIndigo")
    with m.group() as book:
        m.box(1.1, 1.35, 0.22).paint(cover)
        m.box(0.12, 1.37, 0.26).at(-0.5, -0.01, 0).paint(mark)
        m.box(1.0, 1.25, 0.06).at(0.08, 0.05, -0.02).paint("paintWhite")
        # A note, a bolt, a tooth, a window, a cross.
        if v == 0:
            m.box(0.07, 0.56, 0.03).at(0.24, 0.48, 0.12).paint(mark)
            m.box(0.26, 0.17, 0.03).at(0.14, 0.42, 0.12).paint(mark)
            m.box(0.2, 0.14, 0.03).at(0.32, 0.9, 0.12).paint(mark)
        elif v == 1:
            m.box(0.15, 0.5, 0.03).tilt(z=-24).at(0.18, 0.66, 0.12).paint(mark)
            m.box(0.42, 0.12, 0.03).at(0.08, 0.62, 0.12).paint(mark)
            m.box(0.13, 0.44, 0.03).tilt(z=-24).at(0.08, 0.24, 0.12).paint(mark)
        elif v == 2:
            for i in range(4):
                m.box(0.17, 0.26, 0.03).at(-0.22 + i * 0.22, 0.76, 0.12).paint(mark)
                m.box(0.17, 0.2, 0.03).at(-0.22 + i * 0.22, 0.4, 0.12).paint(mark)
        elif v == 3:
            for x in (-0.08, 0.28):
                for y in (0.38, 0.76):
                    m.box(0.3, 0.32, 0.03).at(x, y, 0.12).paint(mark)
        else:
            for lean in (-45, 45):
                m.box(0.1, 0.74, 0.03).tilt(z=lean).at(0.08 + (0.26 if lean > 0 else -0.26), 0.44, 0.12).paint(mark)
    book.tilt(x=-12).at(0, 1.0, 0.05)
    m.box(1.0, 0.1, 0.14).at(0, 1.0, 0.24).paint("boxWoodDark")
    m.stands(1.7, 0.7)


# --- Forty Tunes for One Hand -------------------------------------------------------------


def note(m, x, y, z, up=1, colour="inkIndigo"):
    m.box(0.3, 0.2, 0.05).tilt(z=14).at(x, y, z).paint(colour)
    m.box(0.06, 0.74, 0.05).at(x + 0.12 * up, y + (0.08 if up > 0 else -0.62), z).paint(colour)


def staves(m, long, high, edge):
    """Five lines and a handful of notes on them."""
    for i in range(5):
        m.box(long - 0.3, 0.04, 0.03).at(0, 1.0 + i * 0.3, 0.015).paint("inkIndigo")
    for i in range(max(2, int(long / 0.85))):
        x = -long / 2 + 0.5 + i * 0.85
        if x < long / 2 - 0.35:
            k = (i * 3 + edge.way * 2) % 5
            note(m, x, 0.92 + k * 0.3, 0.04, 1 if k < 3 else -1)


tunes = room("book-tunes")
tunes.floor(tiles(("blossomLight", "blossom", "blossomLight"), gap=0.0), stub="inkIndigo", under="oddRose", rim="oddRose")
tunes.walls(page("blossomLight", "oddRose", "inkIndigo", staves))


@lending("tunes-hand")
def tunes_hand(m, v):
    """One hand as large as a boat, of pale stone, held over the water with its fingers down, as if on keys."""
    for i in range(9):
        m.box(0.66, 0.5, 1.3).at(-2.8 + i * 0.7, 0, 0.1).paint("porcelain")
    for i in (0, 1, 3, 4, 5, 7):
        m.box(0.4, 0.2, 0.8).at(-2.45 + i * 0.7, 0.5, -0.12).paint("inkIndigo")
    m.box(1.5, 1.3, 0.9).at(0.5, 2.5, -0.75).bevel(0.2).paint("coralPink")
    m.box(1.9, 0.7, 0.9).at(0.4, 2.0, -0.2).bevel(0.2).paint("blossom")
    m.box(1.8, 0.5, 1.1).at(0.55, 3.5, -0.8).paint("inkIndigo")
    m.box(1.9, 0.2, 1.2).at(0.55, 3.35, -0.8).paint("porcelain")
    for i, (x, long) in enumerate(((1.15, 1.2), (0.65, 1.5), (0.14, 1.55), (-0.36, 1.25))):
        m.box(0.4, 0.4, 0.8).at(x, 2.0 + 0.1 * (i % 2), 0.4).bevel(0.08).paint("blossom")
        m.box(0.36, long, 0.36).at(x, 2.3 - long, 0.72).bevel(0.06).paint("blossomLight")
        m.box(0.26, 0.22, 0.04).at(x, 2.36 - long, 0.91).paint("coralPink")
    m.box(1.0, 0.4, 0.42).tilt(z=32).at(-0.85, 1.6, 0.3).bevel(0.08).paint("blossom")
    m.stands(6.2, 1.5)


@lending("tunes-stand")
def tunes_stand(m, v):
    """A music stand, and the music on it open at a page with a great many notes."""
    for a in range(3):
        m.box(0.06, 0.06, 0.5).turn(a * 120).at(math.sin(math.radians(a * 120)) * 0.24, 0, math.cos(math.radians(a * 120)) * 0.24).paint("inkIndigo")
    m.cylinder(0.05, 1.2, 6).paint("inkIndigo")
    with m.group() as sheet:
        m.box(1.1, 0.8, 0.05).paint("inkIndigo")
        for x in (-0.26, 0.26):
            m.box(0.48, 0.68, 0.04).at(x, 0.06, 0.04).paint("paintWhite")
            for y in (0.2, 0.42, 0.62):
                m.box(0.4, 0.03, 0.02).at(x, y, 0.065).paint("oddRose")
    sheet.tilt(x=-22).at(0, 1.16, 0)
    m.stands(0.8)


@lending("tunes-stone", variants=3)
def tunes_stone(m, v):
    """A round stone to step on, with its note on it: low, middle or high."""
    m.cylinder(0.92, 0.1, 10).paint("inkIndigo")
    m.cylinder(0.8, 0.16, 10).paint(("coralMagenta", "oddRose", "blossomLight")[v])
    m.cylinder(0.24, 0.2, 8).scale(1.3, 1, 1).at(-0.1, 0, 0.3 - v * 0.26).paint("inkIndigo")
    m.box(0.1, 0.2, 0.7).at(0.16, 0, -0.02 - v * 0.1).paint("inkIndigo")
    m.stands()


# --- A Short History of Bang -----------------------------------------------------------------


def plans(m, long, high, edge):
    """Plans of rockets and a burst or two, in chalk and yellow."""
    for i in range(max(1, int(long / 2.4))):
        x = -long / 2 + 1.2 + i * 2.4
        if x > long / 2 - 0.7:
            break
        if (i + edge.way) % 2:
            for k in range(4):
                m.box(0.08, 1.3, 0.04).tilt(z=k * 45).at(x + math.sin(math.radians(k * 45)) * 0.65, 1.85 - math.cos(math.radians(k * 45)) * 0.65, 0.02).paint("lampYellow")
        else:
            m.box(0.36, 1.1, 0.05).at(x, 1.1, 0.025).paint("snowViolet")
            m.box(0.36, 0.18, 0.06).at(x, 1.5, 0.03).paint("lampYellow")
            for lean, dx in ((-28, 0.1), (28, -0.1)):
                m.box(0.1, 0.44, 0.05).tilt(z=lean).at(x - dx * 2, 2.12, 0.025).paint("snowViolet")
            m.box(0.06, 0.7, 0.04).at(x, 0.42, 0.02).paint("snowViolet")


bang = room("book-bang")
bang.floor(tiles(("nightIce", "inkDark", "nightIce", "nightIceLight"), gap=0.0), stub="nightIceDark", under="inkDark", rim="slateViolet")
bang.walls(page("nightIceDark", "slateViolet", "snowViolet", plans))


@lending("bang-cloud")
def bang_cloud(m, v):
    """A cloud on a pole and a pulley, with a face that is about to say something."""
    for x in (-1.9, 1.9):
        m.box(0.24, 3.9, 0.24).at(x, 0, -0.4).paint("boxWoodDark")
        m.box(0.7, 0.2, 0.9).at(x, 0, -0.3).paint("boxWoodDark")
    m.box(4.3, 0.24, 0.24).at(0, 3.8, -0.4).paint("boxWood")
    for x, y, z, r in ((0, 2.0, 0, 1.15), (-1.2, 2.1, 0, 0.85), (1.2, 2.05, 0, 0.9), (-0.55, 2.7, -0.1, 0.8), (0.6, 2.65, -0.1, 0.85), (0, 1.75, 0.2, 0.7)):
        m.ball(r, 1).scale(1, 0.72, 0.7).at(x, y, z).paint(("snowViolet", "slateViolet")[int(y * 10) % 2])
    for x in (-0.42, 0.42):
        m.box(0.2, 0.26, 0.06).at(x, 2.66, 0.86).paint("lampYellow")
        m.box(0.36, 0.08, 0.08).tilt(z=-20 if x < 0 else 20).at(x, 3.0, 0.84).paint("nightIceDark")
    m.box(0.5, 0.1, 0.06).at(0, 2.36, 0.9).paint("nightIceDark")
    m.stands(4.4, 1.2)


@lending("bang-bolt")
def bang_bolt(m, v):
    """The bolt itself, in three jags, from the cloud into the water. The page shows it and takes it away."""
    for x, y, lean, long in ((-0.09, 2.2, -20, 1.3), (0.4, 1.15, 24, 1.2), (0.0, 0.0, -18, 1.3)):
        m.box(0.24, long, 0.12).tilt(z=lean).at(x, y, 0).paint("lampYellow").use("lamp")
        m.box(0.1, long, 0.14).tilt(z=lean).at(x, y, 0).paint("sparkWhite").use("lamp")


@lending("bang-barrel")
def bang_barrel(m, v):
    """A barrel of something, a bundle of rockets in it, and a bucket of sand beside, as one should."""
    m.lathe([(0.42, 0), (0.52, 0.45), (0.42, 0.9)], 9).paint("bootLeatherDark")
    for y, r in ((0.16, 0.48), (0.68, 0.49)):
        m.cylinder(r, 0.09, 9).at(0, y, 0).paint("lampYellow")
    for i, (x, z) in enumerate(((0, 0), (0.2, 0.1), (-0.18, 0.12), (0.05, -0.2))):
        m.cylinder(0.1, 0.7, 6).tilt(z=x * -30, x=z * 30).at(x, 0.8, z).paint(("feltRed", "lampYellow", "paneBlue", "paneTeal")[i])
        m.cone(0.14, 0.2, 6).tilt(z=x * -30, x=z * 30).at(x * 1.9, 1.48, z * 1.9).paint("paintWhite")
    m.cylinder(0.24, 0.4, 8, 0.3).at(0.78, 0, 0.3).paint("feltRed")
    m.cylinder(0.25, 0.04, 8).at(0.78, 0.38, 0.3).paint("sand")
    m.stands(1.4, 1.0, 0.2)


@lending("bang-stone", variants=5)
def bang_stone(m, v):
    """A square stone with one to five dots on it, as on a die."""
    m.box(1.44, 0.1, 1.44).paint("nightIceDark")
    m.box(1.28, 0.16, 1.28).paint("snowViolet")
    near = 0.34
    dots = {
        0: ((0, 0),),
        1: ((-near, near), (near, -near)),
        2: ((-near, near), (0, 0), (near, -near)),
        3: ((-near, near), (near, near), (-near, -near), (near, -near)),
        4: ((-near, near), (near, near), (0, 0), (-near, -near), (near, -near)),
    }[v]
    for x, z in dots:
        m.cylinder(0.15, 0.21, 8).at(x, 0, z).paint("lampYellow")
    m.stands()


# --- Mind Your Fingers --------------------------------------------------------------------------


def bitten(m, long, high, edge):
    """Printed hands, each with a finger the fewer, and a row of teeth along the top."""
    for i in range(int(long / 0.5)):
        x = -long / 2 + 0.25 + i * 0.5
        m.pyramid(0.36, 0.42, 0.14).tilt(x=180).at(x, high, 0.05).paint("porcelain")
    count = max(1, int(long / 1.7))
    for i in range(count):
        x = -long / 2 + (i + 0.5) * long / count
        m.box(0.5, 0.5, 0.04).at(x, 1.0, 0.02).paint("feltRed")
        for k in range(4):
            if k != (i + edge.way) % 5:
                m.box(0.1, 0.4 + 0.08 * (k in (1, 2)), 0.04).at(x - 0.195 + k * 0.13, 1.5, 0.02).paint("feltRed")
        m.box(0.3, 0.12, 0.04).tilt(z=34).at(x + 0.34, 1.2, 0.02).paint("feltRed")


fingers = room("book-fingers")
fingers.floor(tiles(("crabRose", "crabPale", "crabRose", "crabShell"), gap=0.0), stub="parasolDark", under="feltRed", rim="feltRed")
fingers.walls(page("crabRose", "parasolDark", "porcelain", bitten))


@lending("fingers-jaws")
def fingers_jaws(m, v):
    """A great red book that stands open like a mouth, with teeth all along its pages, and a glove that did not get away."""
    m.box(4.6, 0.3, 1.7).at(0, 0, 0.2).paint("parasolDark")
    m.box(4.2, 0.3, 1.5).at(0, 0.3, 0.25).paint("porcelain")
    m.box(3.6, 0.1, 1.1).at(0, 0.56, 0.2).paint("coralRed")
    with m.group() as lid:
        m.box(4.6, 0.3, 1.9).at(0, 0.3, 0.9).paint("feltRed")
        m.box(4.2, 0.3, 1.7).at(0, 0, 0.9).paint("porcelain")
        for i in range(8):
            m.pyramid(0.42, 0.46, 0.3).tilt(x=180).at(-1.72 + i * 0.49, 0.02, 1.6).paint("boneOld")
        for x in (-0.9, 0.9):
            m.ball(0.32).at(x, 0.5, 1.3).paint("porcelain")
            m.ball(0.15).at(x, 0.7, 1.52).paint("eye")
    lid.tilt(x=-42).at(0, 1.4, -0.7)
    m.box(4.6, 1.7, 0.3).at(0, 0, -0.7).paint("parasolDark")
    for i in range(8):
        m.pyramid(0.4, 0.44, 0.3).at(-1.72 + i * 0.49, 0.58, 0.85).paint("boneOld")
    m.box(0.36, 0.3, 0.16).at(0.7, 0.62, 1.06).paint("lampYellow")
    for k in range(3):
        m.box(0.09, 0.24, 0.1).at(0.58 + k * 0.12, 0.88, 1.06).paint("lampYellow")
    m.stands(4.6, 1.8)


@lending("fingers-line")
def fingers_line(m, v):
    """A washing line of gloves, no two with as many fingers."""
    for x in (-1.3, 1.3):
        m.box(0.12, 1.9, 0.12).at(x, 0, 0).paint("boxWoodDark")
    m.box(2.6, 0.04, 0.04).at(0, 1.76, 0).paint("rope")
    for i, (x, c) in enumerate(((-0.9, "lampYellow"), (-0.3, "canvasBlue"), (0.3, "steamGreen"), (0.9, "porcelain"))):
        m.box(0.3, 0.42, 0.08).at(x, 1.32, 0).paint(c)
        for k in range(4 - (i % 3)):
            m.box(0.06, 0.22, 0.07).at(x - 0.11 + k * 0.075, 1.12, 0).paint(c)
        m.box(0.06, 0.1, 0.1).at(x, 1.7, 0).paint("woodPale")
    m.stands(2.6, 0.3)


@lending("fingers-kit")
def fingers_kit(m, v):
    """A chest for first help, open, and rather empty: rolls of bandage, plasters, and a jar with a bite out of it."""
    m.box(1.3, 0.5, 0.8).paint("porcelain")
    m.box(1.2, 0.04, 0.7).at(0, 0.48, 0).paint("porcelainShade")
    m.box(1.3, 0.5, 0.1).tilt(x=-14).at(0, 0.5, -0.4).paint("porcelain")
    m.box(0.12, 0.34, 0.03).at(0, 0.08, 0.41).paint("feltRed")
    m.box(0.34, 0.12, 0.03).at(0, 0.19, 0.41).paint("feltRed")
    for x in (-0.35, -0.02):
        m.cylinder(0.15, 0.2, 8).at(x, 0.5, 0.1).paint("furPale")
        m.cylinder(0.05, 0.21, 6).at(x, 0.5, 0.1).paint("furShade")
    m.cylinder(0.13, 0.3, 7).at(0.4, 0.5, 0).paint("glassPale")
    m.box(0.8, 0.03, 0.16).turn(24).at(0.8, 0, 0.6).paint("furPale")
    m.stands(1.4, 0.9)


# --- Read by a Window --------------------------------------------------------------------------------


def panels(m, long, high, edge):
    """Panelled wood and paper gone brown, paler where pictures hung."""
    m.box(long, 0.9, 0.06).at(0, 0.34, 0.03).paint("boxWood")
    m.box(long, 0.1, 0.12).at(0, 1.24, 0.06).paint("boxWoodDark")
    count = max(1, round(long / 1.5))
    for i in range(count):
        x = -long / 2 + (i + 0.5) * long / count
        m.box(long / count - 0.34, 0.56, 0.04).at(x, 0.5, 0.07).paint("boxWoodLight")
        if (i + edge.way) % 2:
            m.box(0.8, 1.0, 0.03).at(x, 1.7, 0.015).paint("lampPaper")


window = room("book-window")
window.floor(boards(("boxWoodLight", "woodPale", "boxWoodLight", "plank"), gap=0.0), stub="boxWoodDark", rim="boxWoodDark")
window.walls(page("mapleGold", "boxWoodDark", "boxWoodLight", panels))


@lending("window-tall")
def window_tall(m, v):
    """The window: twelve panes of sky up to the roof, a curtain at either side, and a deep seat under it."""
    m.box(3.5, 4.1, 0.3).at(0, 0, -0.3).paint("boxWoodDark")
    for i in range(3):
        for j in range(4):
            c = ("lampSky", "sparkWhite", "lampSky", "wallBlue")[(i + j * 2) % 4]
            m.box(0.9, 0.72, 0.08).at(-1.0 + i * 1.0, 0.94 + j * 0.78, -0.14).paint(c).use("window")
    m.box(3.3, 0.6, 0.8).at(0, 0, 0.2).paint("boxWood")
    m.box(3.1, 0.18, 0.76).at(0, 0.6, 0.2).paint("feltRed")
    m.box(0.6, 0.44, 0.2).tilt(z=8).at(-1.1, 0.76, 0).paint("canvasBlue")
    for side in (-1, 1):
        for k in range(3):
            m.box(0.24, 3.5, 0.2).at(side * (1.62 + k * 0.2), 0.5, 0.0 + 0.08 * (k % 2)).paint(("dyeMain", "dyeShade")[k % 2])
        m.box(0.7, 0.12, 0.3).at(side * 1.82, 1.6, 0.02).paint("brass")
    m.cylinder(0.07, 4.6, 6).tilt(z=90).at(2.3, 4.0, 0.06).paint("brass")
    m.stands(4.4, 1.0)


@lending("window-chair")
def window_chair(m, v):
    """An armchair somebody has only just got up from. The book on its arm lies face down."""
    m.box(1.3, 0.5, 1.2).at(0, 0.12, 0).bevel(0.08).paint("steamGreen")
    m.box(1.0, 0.18, 0.9).at(0, 0.6, 0.1).paint("glassGreen")
    m.box(1.3, 1.1, 0.34).tilt(x=-8).at(0, 0.5, -0.44).bevel(0.08).paint("steamGreen")
    for side in (-1, 1):
        m.box(0.28, 0.5, 1.1).at(side * 0.62, 0.45, 0).bevel(0.06).paint("steamDark")
        for z in (-0.45, 0.45):
            m.box(0.12, 0.14, 0.12).at(side * 0.5, 0, z).paint("boxWoodDark")
    m.prism(0.44, 0.16, 0.36).at(0.62, 0.95, 0.2).paint("feltRed")
    m.stands(1.5, 1.2)


@lending("window-cat")
def window_cat(m, v):
    """A ginger cat on a pile of books, asleep exactly where the sun was an hour ago."""
    for i, (w, d, t, c) in enumerate(((1.1, 0.8, 4, "canvasBlue"), (1.0, 0.74, -7, "feltRed"), (0.95, 0.7, 9, "steamGreen"))):
        m.box(w, 0.2, d).turn(t).at(0, i * 0.2, 0).paint(c)
        m.box(w - 0.06, 0.12, d + 0.02).turn(t).at(0.05, i * 0.2 + 0.04, 0).paint("furPale")
    m.ball(0.34).scale(1.25, 0.62, 0.85).at(0, 0.58, 0).paint("mapleOrange")
    m.ball(0.17).at(0.32, 0.64, 0.14).paint("mapleOrange")
    for z in (0.06, 0.24):
        m.pyramid(0.09, 0.12, 0.09).at(0.32, 0.94, z).paint("maple")
    for x in (-0.16, 0.04):
        m.box(0.07, 0.05, 0.42).at(x, 0.97, 0).paint("maple")
    m.box(0.5, 0.1, 0.1).at(0.05, 0.62, 0.32).paint("maple")
    m.stands(1.1, 0.8)


# --- Errata ---------------------------------------------------------------------------------------------


def corrected(m, long, high, edge):
    """Lines of print, some struck out in red, and a red mark in the margin."""
    for j in range(6):
        y, left, k = 0.7 + j * 0.38, -long / 2 + 0.4, 0
        while left < long / 2 - 0.7:
            w = 0.4 + 0.22 * ((j * 3 + k * 5 + edge.way) % 4)
            w = min(w, long / 2 - 0.3 - left)
            m.box(w, 0.12, 0.03).at(left + w / 2, y, 0.015).paint("ashDark")
            if (j * 5 + k * 3 + edge.way) % 7 == 0:
                m.box(w + 0.16, 0.06, 0.05).tilt(z=4).at(left + w / 2, y + 0.03, 0.03).paint("paintRed")
            left += w + 0.2
            k += 1


errata = room("book-errata")
errata.floor(tiles(("porcelain", "ivoryLight", "porcelain", "paintWhite"), gap=0.0), stub="ashDark", under="ivoryCool", rim="ivoryCool")
errata.walls(page("porcelain", "ivoryCool", "paintRed", corrected))


@lending("errata-chair")
def errata_chair(m, v):
    """A table laid for tea and a chair to it, both of them upside down on the ceiling, which is a slab on two posts."""
    for x in (-2.3, 2.3):
        m.box(0.3, 3.9, 0.3).at(x, 0, -0.2).paint("ivoryCool")
        m.box(0.6, 0.24, 0.6).at(x, 0, -0.2).paint("paintRed")
    m.box(5.2, 0.26, 1.7).at(0, 3.9, 0).paint("porcelainShade")
    m.box(2.0, 0.12, 1.1).at(-0.7, 2.7, 0).paint("boxWoodLight")
    for x in (-1.55, 0.15):
        for z in (-0.4, 0.4):
            m.box(0.14, 1.1, 0.14).at(x, 2.8, z).paint("boxWood")
    m.cylinder(0.16, 0.24, 8, 0.24).at(-0.9, 2.46, 0.1).paint("canvasBlue")
    m.cylinder(0.14, 0.05, 8).at(-0.2, 2.65, 0.15).paint("canvasBlue")
    m.cylinder(0.07, 0.14, 7, 0.1).at(-0.2, 2.52, 0.15).paint("paintWhite")
    m.box(0.8, 0.12, 0.8).at(1.35, 3.2, 0).paint("paintRed")
    for x in (1.02, 1.68):
        for z in (-0.32, 0.32):
            m.box(0.11, 0.6, 0.11).at(x, 3.3, z).paint("boxWood")
    m.box(0.12, 1.1, 0.8).at(1.72, 2.1, 0).paint("paintRed")
    m.stands(5.0, 1.0)


@lending("errata-stairs")
def errata_stairs(m, v):
    """Four steps up to a painted door, with the arrow to it struck out."""
    for i in range(4):
        m.box(1.5, 0.32 * (i + 1), 0.42).at(0, 0, 0.7 - i * 0.42).paint(("ivoryLight", "ivoryCool")[i % 2])
        m.box(0.7, 0.03, 0.4).at(0, 0.32 * (i + 1), 0.7 - i * 0.42).paint("paintRed")
    m.box(1.7, 3.2, 0.24).at(0, 0, -0.9).paint("porcelainShade")
    m.box(1.1, 1.7, 0.06).at(0, 1.28, -0.76).paint("paintRed")
    m.box(0.9, 1.5, 0.05).at(0, 1.34, -0.73).paint("dyeMain")
    m.ball(0.07).at(-0.32, 1.95, -0.7).paint("brass")
    m.stands(1.7, 2.0)


@lending("errata-sign")
def errata_sign(m, v):
    """A signpost with two hands that point the same way, and both of them struck out."""
    m.box(0.16, 2.3, 0.16).paint("boxWood")
    for y, turn, c in ((1.8, 8, "porcelain"), (1.3, -12, "ivoryCool")):
        with m.group() as hand:
            m.box(1.2, 0.32, 0.08).at(0.4, 0, 0.1).paint(c)
            m.pyramid(0.32, 0.26, 0.08).tilt(z=-90).at(1.0, 0.16, 0.1).paint(c)
            m.box(0.8, 0.07, 0.03).at(0.36, 0.13, 0.15).paint("ashDark")
            m.box(1.1, 0.06, 0.04).tilt(z=9).at(0.4, 0.12, 0.17).paint("paintRed")
        hand.turn(turn).at(0, y, 0)
    m.cylinder(0.3, 0.14, 7).paint("ivoryCool")
    m.stands(0.5)


@lending("book-margin")
def book_margin(m, v):
    """A leaf that stands on edge like a slate, and somebody's pencil through it where they left it."""
    m.box(0.9, 0.1, 0.4).paint("boxWoodDark")
    with m.group() as leaf:
        m.box(0.8, 1.05, 0.06).paint("paintWhite")
        for i, w in enumerate((0.5, 0.6, 0.42, 0.56)):
            m.box(w, 0.05, 0.02).tilt(z=(-3, 2, -2, 3)[i]).at(-0.05, 0.84 - i * 0.19, 0.04).paint("ashDark")
    leaf.tilt(x=-14).at(0, 0.1, 0)
    m.cylinder(0.05, 0.7, 6).tilt(z=-38).at(0.12, 0.72, 0.1).paint("lampYellow")
    m.cone(0.05, 0.12, 6).tilt(z=142).at(0.12, 0.72, 0.1).paint("woodPale")
    m.stands(0.9, 0.4)


# --- Eugenia Vellum ---------------------------------------------------------------------------------------


@townsperson("eugenia-vellum")
def eugenia(m, v):
    """Eugenia Vellum: upright as a bookend, a long green dress with a white collar, a chain of keys, and a stamp in one hand."""
    legs(m, "steamDark", "eye", leg=0.15)
    body(m, "steamGreen", width=0.44, depth=0.3)
    m.lathe([(0.4, 0.12), (0.34, 0.4), (0.25, 0.72)], 9).paint("steamGreen")
    m.lathe([(0.41, 0.12), (0.4, 0.2)], 9).paint("steamDark")
    m.box(0.4, 0.1, 0.34).at(0, 1.16, 0).paint("paintWhite")
    m.box(0.09, 0.09, 0.03).at(0, 1.08, 0.18).paint("brass")
    m.box(0.46, 0.06, 0.33).at(0, 0.72, 0).paint("bootLeatherDark")
    for i in range(3):
        m.box(0.03, 0.15, 0.03).at(-0.12 - i * 0.05, 0.56, 0.2).paint("brass")
    arm(m, -1, "steamGreen", "skinMid", width=0.44, forward=30, bend=70)
    hand = arm(m, 1, "steamGreen", "skinMid", width=0.44, forward=36, bend=64)
    with hand:
        m.cylinder(0.035, 0.18, 6).at(0, -0.36, 0.05).paint("feltRed")
        m.box(0.13, 0.05, 0.1).at(0, -0.4, 0.05).paint("boxWoodDark")


@head_of("eugenia-vellum")
def eugenia_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.09)
    hair_cap(m, "hairGrey", height=0.1, back=0.3)
    m.ball(0.15).at(0, 0.42, -0.1).paint("hairGrey")
    # A pencil through the bun. She would tell you it has always been there.
    m.box(0.46, 0.04, 0.04).tilt(z=16).at(0, 0.54, -0.1).paint("lampYellow")
    for x in (-0.1, 0.1):
        m.box(0.13, 0.11, 0.02).at(x, 0.07, FRONT + 0.005).paint("brass")
        m.box(0.09, 0.07, 0.03).at(x, 0.09, FRONT + 0.005).paint("lampSky")
        m.box(0.04, 0.05, 0.02).at(x, 0.1, FRONT + 0.02).paint("eye")
    m.box(0.08, 0.02, 0.02).at(0, 0.12, FRONT + 0.005).paint("brass")
    m.box(0.12, 0.03, 0.02).at(0, -0.03, FRONT).paint("coralDark")
