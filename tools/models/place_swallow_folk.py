"""
Who lives in the Swallow (task 5.70.2): the couple who were swallowed with their
furniture, a guest who has been leaving for eleven years, a clock-mender, the lobster
who does the accounts, and the cat in the fifth berth.
"""

import math

from townsfolk import FRONT, HEAD, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson


@townsperson("marjorie")
def marjorie(m, v):
    """Marjorie Sill: sixty, broad, in a teal dress to the floor and an apron with a pocket full of pegs."""
    m.lathe([(0.42, 0), (0.4, 0.1), (0.3, HIP + 0.08)], 10).paint("clothTeal")
    body(m, "clothTeal", width=0.54, depth=0.34)
    m.loft([[(-0.24, 0.12, 0.39), (0.24, 0.12, 0.39), (0.24, 0.12, 0.42), (-0.24, 0.12, 0.42)], [(-0.18, HIP + 0.1, 0.27), (0.18, HIP + 0.1, 0.27), (0.18, HIP + 0.1, 0.31), (-0.18, HIP + 0.1, 0.31)]]).paint("paintWhite")
    m.box(0.3, 0.34, 0.03).at(0, HIP + 0.1, 0.18).paint("paintWhite")
    m.box(0.58, 0.07, 0.37).at(0, HIP + 0.05, 0).paint("paintWhite")
    m.box(0.24, 0.14, 0.03).at(0, 0.38, 0.38).paint("canvas")
    for x in (-0.07, 0, 0.07):
        m.box(0.035, 0.12, 0.03).at(x, 0.48, 0.39).paint("woodPale")
    arm(m, 1, "clothTeal", "skinMid", width=0.56, thick=0.16, forward=20, bend=60)
    arm(m, -1, "clothTeal", "skinMid", width=0.56, thick=0.16, forward=34, bend=80)
    # A cloth over one arm.
    m.box(0.3, 0.26, 0.05).at(-0.3, 0.72, 0.36).paint("canvasRed")
    m.box(0.3, 0.05, 0.06).at(-0.3, 0.78, 0.365).paint("paintWhite")


@head_of("marjorie")
def marjorie_head(m, v):
    skull(m, "skinMid")
    eyes(m, y=0.27)
    hair_cap(m, "hairGrey")
    m.ball(0.17, 1).at(0, 0.44, -0.14).paint("hairGrey")
    # A peg in her hair, for later.
    m.box(0.05, 0.2, 0.05).tilt(z=50).at(0.14, 0.52, -0.1).paint("woodPale")
    for x in (-0.13, 0.13):
        m.box(0.08, 0.06, 0.02).at(x, 0.12, FRONT).paint("blush")
    m.box(0.16, 0.035, 0.02).at(0, 0.08, FRONT).paint("coralRed")
    m.box(0.07, 0.07, 0.05).at(0, 0.15, FRONT + 0.01).paint("skinMid")


@townsperson("norbert")
def norbert(m, v):
    """Norbert Sill: sixty-five, thin, a porter's red jacket with brass buttons over pyjama trousers, and a boathook."""
    legs(m, "canvasBlue", "canvasRed", leg=0.17)
    for y in (0.16, 0.32, 0.48):
        for x in (-0.12, 0.12):
            m.box(0.19, 0.05, 0.21).at(x, y, 0).paint("paintWhite")
    body(m, "canvasRed", width=0.46, depth=0.3)
    m.box(0.48, 0.12, 0.32).at(0, HIP - 0.06, 0).paint("canvasRed")
    for y in (0.08, 0.24, 0.4):
        for x in (-0.11, 0.11):
            m.box(0.055, 0.055, 0.03).at(x, HIP + y, 0.16).paint("sunGold")
    m.box(0.5, 0.06, 0.33).at(0, HIP + 0.53, 0).paint("sunGold")
    arm(m, 1, "canvasRed", "skinLight", width=0.46, thick=0.13, forward=8, bend=16)
    arm(m, -1, "canvasRed", "skinLight", width=0.46, thick=0.13, forward=36, bend=50)
    m.cylinder(0.035, 2.0, 6).at(-0.34, 0, 0.4).paint("woodPale")
    m.cylinder(0.05, 0.16, 6, top=0.02).at(-0.34, 1.98, 0.4).paint("iron")
    m.box(0.16, 0.05, 0.05).at(-0.27, 1.9, 0.4).paint("iron")


@head_of("norbert")
def norbert_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.27)
    for x in (-0.25, 0.25):
        m.box(0.06, 0.16, 0.24).at(x, 0.2, -0.04).paint("paintWhite")
    m.box(0.34, 0.07, 0.05).at(0, 0.11, FRONT + 0.02).paint("paintWhite")
    m.box(0.09, 0.12, 0.1).at(0, 0.17, FRONT + 0.03).paint("skinLight")
    # A pillbox cap, with a small bird on the front of it.
    m.cylinder(0.25, 0.2, 10).at(0, 0.46, 0).paint("canvasRed")
    m.cylinder(0.26, 0.05, 10).at(0, 0.46, 0).paint("sunGold")
    m.box(0.12, 0.04, 0.03).at(0, 0.58, 0.25).paint("sunGold")


@townsperson("tarrow")
def tarrow(m, v):
    """Mr Tarrow: fifty, round, in a travelling coat buttoned to the chin, with one case in hand and a rolled map."""
    legs(m, "clothGrey", "bootLeatherDark", leg=0.18)
    body(m, "coatWool", width=0.58, depth=0.4)
    m.box(0.62, 0.36, 0.44).at(0, 0.34, 0).paint("coatWool")
    m.box(0.05, 0.86, 0.03).at(0.05, 0.36, 0.215).paint("coatWoolDark")
    for y in (0.42, 0.62, 0.82, 1.02):
        m.box(0.06, 0.06, 0.03).at(-0.04, y, 0.22).paint("coatWoolDark")
    m.box(0.5, 0.12, 0.4).at(0, 1.17, 0).paint("coralYellow")
    m.box(0.13, 0.42, 0.05).at(0.16, 0.82, 0.22).paint("coralYellow")
    arm(m, 1, "coatWool", "skinTan", width=0.6, thick=0.16, forward=0, bend=6)
    arm(m, -1, "coatWool", "skinTan", width=0.6, thick=0.16, forward=40, bend=70)
    m.box(0.16, 0.34, 0.54).at(0.44, 0.22, 0.02).paint("bootLeatherLight")
    m.box(0.18, 0.36, 0.06).at(0.44, 0.21, 0.16).paint("bootLeatherDark")
    m.box(0.05, 0.08, 0.2).at(0.44, 0.56, 0.02).paint("bootLeatherDark")
    m.cylinder(0.05, 0.44, 7).tilt(z=68).at(-0.12, 0.9, 0.42).paint("canvas")


@head_of("tarrow")
def tarrow_head(m, v):
    skull(m, "skinTan")
    eyes(m, y=0.27, height=0.08)
    m.box(0.3, 0.05, 0.04).at(0, 0.12, FRONT + 0.01).paint("hairBrown")
    for x in (-0.16, 0.16):
        m.box(0.05, 0.08, 0.04).at(x, 0.13, FRONT + 0.01).paint("hairBrown")
    m.box(HEAD + 0.04, 0.16, 0.44).at(0, 0.34, -0.02).paint("hairBrown")
    # A travelling hat with a label still on it.
    m.cylinder(0.36, 0.05, 12).at(0, 0.46, 0).paint("bootLeather")
    m.cylinder(0.24, 0.2, 10, top=0.2).at(0, 0.5, 0).paint("bootLeather")
    m.cylinder(0.25, 0.05, 10).at(0, 0.52, 0).paint("dyeTrim")
    m.box(0.1, 0.13, 0.02).tilt(z=14).at(0.2, 0.4, 0.3).paint("paintWhite")


@townsperson("odile")
def odile(m, v):
    """Odile Cogg: forty, small and quick, in an overall with a hundred pockets, clock hands in most of them, asleep on her feet and content."""
    legs(m, "clothNavy", "bootLeather", leg=0.18)
    body(m, "clothNavy", width=0.46, depth=0.3)
    m.box(0.38, 0.3, 0.03).at(0, HIP + 0.12, 0.16).paint("canvasBlue")
    for x in (-0.13, 0.13):
        m.box(0.07, 0.3, 0.32).at(x, HIP + 0.32, 0).paint("canvasBlue")
        m.box(0.12, 0.12, 0.03).at(x, 0.42, 0.11).paint("canvasBlue")
    for x, h in ((-0.12, 0.16), (-0.04, 0.22), (0.06, 0.13), (0.13, 0.19)):
        m.box(0.03, h, 0.02).at(x, HIP + 0.34, 0.18).paint("brass")
    arm(m, 1, "paintWhite", "skinDark", width=0.48, thick=0.13, forward=30, bend=86)
    arm(m, -1, "paintWhite", "skinDark", width=0.48, thick=0.13, forward=30, bend=70)
    # A clock's works in one hand, and a very small screwdriver in the other.
    m.cylinder(0.13, 0.05, 10).tilt(x=70).at(0.24, 0.92, 0.42).paint("brass")
    m.cylinder(0.06, 0.07, 8).tilt(x=70).at(0.24, 0.92, 0.43).paint("bronzeDark")
    m.box(0.03, 0.2, 0.03).tilt(z=50).at(-0.16, 0.94, 0.42).paint("coralRed")


@head_of("odile")
def odile_head(m, v):
    skull(m, "skinDark")
    eyes(m, y=0.25, height=0.05)
    m.box(HEAD + 0.05, 0.14, 0.46).at(0, 0.4, 0).paint("hairDark")
    for x in (-0.25, 0.25):
        m.ball(0.15, 1).at(x, 0.32, -0.08).paint("hairDark")
    m.box(HEAD + 0.06, 0.06, 0.47).at(0, 0.36, 0).paint("coralOrange")
    # A glass pushed up on her brow, for small work.
    m.cylinder(0.09, 0.12, 8).tilt(x=90).at(0.12, 0.42, FRONT + 0.02).paint("brass")
    m.cylinder(0.06, 0.14, 8).tilt(x=90).at(0.12, 0.42, FRONT + 0.03).paint("spongeGlass")
    m.box(0.12, 0.03, 0.02).at(0, 0.09, FRONT).paint("blush")


@townsperson("thermidor")
def thermidor(m, v):
    """Thermidor, a lobster as tall as a boy, upright, in sleeve garters and a green eyeshade. He came aboard in a pot, and kept the lid."""
    # The tail he sits back on, plate over plate.
    for i, (z, y, r) in enumerate(((-0.12, 0.16, 0.27), (-0.32, 0.1, 0.24), (-0.52, 0.06, 0.2), (-0.68, 0.04, 0.15))):
        m.cylinder(r, 0.2, 9, top=r * 0.8).tilt(x=-50 - i * 12).at(0, y, z).paint("coralRed" if i % 2 else "canvasRed")
    for s in (-1, 0, 1):
        m.box(0.16, 0.05, 0.26).turn(s * 28).at(s * 0.13, 0.03, -0.9).paint("roof")
    m.lathe([(0.24, 0.14), (0.3, 0.4), (0.26, 0.72), (0.16, 0.95)], 9).paint("coralRed")
    # A paler front, a wing collar and a small black tie.
    m.box(0.26, 0.5, 0.06).at(0, 0.3, 0.24).paint("coralOrange")
    for y in (0.38, 0.5, 0.62):
        m.box(0.24, 0.025, 0.07).at(0, y, 0.245).paint("roof")
    m.box(0.3, 0.08, 0.2).at(0, 0.86, 0.1).paint("paintWhite")
    m.box(0.16, 0.08, 0.05).at(0, 0.84, 0.23).paint("bogWood")
    for s in (-1, 1):
        for k in range(3):
            m.box(0.34, 0.05, 0.05).tilt(z=-s * (28 + k * 8)).at(s * 0.36, 0.26 + k * 0.1, 0.06 - k * 0.05).paint("roof")
        m.box(0.12, 0.34, 0.12).tilt(z=s * 34, x=-20).at(s * 0.34, 0.62, 0.1).paint("coralRed")
        m.box(0.16, 0.06, 0.16).tilt(z=s * 34).at(s * 0.4, 0.74, 0.12).paint("coralYellow")
    # The large claw holds the page flat. The small one has the pen.
    m.ball(0.22, 1).scale(0.75, 1.15, 0.7).at(0.46, 0.46, 0.3).paint("canvasRed")
    m.pyramid(0.14, 0.24, 0.14).at(0.4, 0.92, 0.3).paint("canvasRed")
    m.pyramid(0.12, 0.2, 0.12).at(0.55, 0.9, 0.3).paint("coralRed")
    m.ball(0.15, 1).scale(0.75, 1.15, 0.7).at(-0.46, 0.56, 0.3).paint("canvasRed")
    m.box(0.03, 0.34, 0.03).tilt(z=24, x=-20).at(-0.44, 0.8, 0.36).paint("paintWhite")


@head_of("thermidor")
def thermidor_head(m, v):
    m.loft([[(-0.16, 0, -0.14), (0.16, 0, -0.14), (0.16, 0, 0.18), (-0.16, 0, 0.18)], [(-0.15, 0.24, -0.14), (0.15, 0.24, -0.14), (0.1, 0.2, 0.24), (-0.1, 0.2, 0.24)]]).paint("coralRed")
    for s in (-1, 1):
        m.box(0.04, 0.12, 0.04).at(s * 0.11, 0.22, 0.12).paint("roof")
        m.ball(0.07, 1).at(s * 0.11, 0.32, 0.13).paint("eye")
        m.box(0.03, 0.03, 0.03).at(s * 0.1 + 0.02, 0.4, 0.19).paint("sparkWhite")
        points = ((0.07, 0.22, 0.2), (0.16, 0.5, 0.42), (0.34, 0.66, 0.5), (0.58, 0.62, 0.42))
        for (x0, y0, z0), (x1, y1, z1) in zip(points, points[1:]):
            m.loft([[(s * x + dx, y + dy, z) for dx, dy in ((-0.022, -0.022), (0.022, -0.022), (0.022, 0.022), (-0.022, 0.022))] for x, y, z in ((x0, y0, z0), (x1, y1, z1))]).paint("roof")
        m.box(0.04, 0.1, 0.04).tilt(z=s * 20).at(s * 0.06, -0.04, 0.2).paint("coralOrange")
    # The eyeshade.
    m.cylinder(0.2, 0.05, 10).at(0, 0.22, 0).paint("steamGreen")
    m.box(0.36, 0.03, 0.2).tilt(x=10).at(0, 0.25, 0.22).paint("steamGreen")


@townsperson("mossop")
def mossop(m, v):
    """Mossop, a large grey cat with a white front, sitting up in a basket that is tied to a cleat."""
    m.lathe([(0.42, 0), (0.52, 0.12), (0.5, 0.24), (0.4, 0.24), (0.38, 0.08)], 11).paint("thatch")
    m.lathe([(0.53, 0.13), (0.54, 0.2)], 11).paint("woodPale")
    m.cylinder(0.4, 0.12, 10).at(0, 0.04, 0).paint("canvasRed")
    m.lathe([(0.24, 0.12), (0.27, 0.26), (0.16, 0.5)], 9).at(0, 0, -0.03).paint("clothGrey")
    m.box(0.18, 0.3, 0.08).at(0, 0.16, 0.18).paint("ivoryLight")
    for x in (-0.09, 0.09):
        m.box(0.1, 0.09, 0.16).at(x, 0.14, 0.24).paint("ivoryLight")
    for i in range(5):
        a = math.radians(150 - i * 26)
        m.box(0.1, 0.1, 0.16).turn(-math.degrees(a)).at(math.cos(a) * 0.3, 0.2, math.sin(a) * 0.3 * -1 - 0.02).paint("clothGrey" if i < 4 else "ivoryLight")
    # The mooring: one proper line to one small cleat.
    m.box(0.05, 0.05, 0.42).turn(30).at(0.56, 0.05, 0.28).paint("rope")
    m.box(0.22, 0.07, 0.08).at(0.7, 0.03, 0.46).paint("iron")
    m.stands(0.95)


@head_of("mossop")
def mossop_head(m, v):
    m.box(0.34, 0.27, 0.27).bevel(0.05).paint("clothGrey")
    for s in (-1, 1):
        m.pyramid(0.12, 0.16, 0.08).at(s * 0.11, 0.24, -0.02).paint("clothGrey")
        m.pyramid(0.06, 0.09, 0.04).at(s * 0.11, 0.25, 0.02).paint("blossom")
        m.box(0.08, 0.055, 0.02).at(s * 0.085, 0.13, 0.135).paint("steamLime")
        m.box(0.02, 0.055, 0.025).at(s * 0.085, 0.13, 0.138).paint("eye")
        for y in (0.04, 0.08):
            m.box(0.16, 0.012, 0.012).at(s * 0.2, y, 0.13).paint("sparkWhite")
    m.box(0.16, 0.1, 0.06).at(0, 0.02, 0.13).paint("ivoryLight")
    m.box(0.045, 0.03, 0.03).at(0, 0.1, 0.155).paint("blush")
