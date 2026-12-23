"""The lamplighter of Lanternquay and the keeper of its lost property (task 5.8), made as those in townsfolk.py are."""

from bobbers import bobber
from townsfolk import FRONT, HEAD, HIP, arm, body, eyes, head_of, legs, skull, townsperson


@townsperson("amos")
def amos(m, v):
    """Amos Gutteridge: long, thin and bent, a coat of many pockets with a wick in each, a hand on his bad knee."""
    legs(m, "clothGrey", "voidBlack", leg=0.16)
    # A bandage where the knee gives trouble.
    m.box(0.2, 0.12, 0.2).at(0.11, 0.3, 0).paint("paintWhite")
    body(m, "clothNavy", width=0.44, depth=0.28)
    m.box(0.5, 0.42, 0.34).at(0, 0.36, -0.01).paint("clothNavy")
    m.box(0.12, 0.98, 0.03).at(0, 0.36, 0.165).paint("canvasRed")
    for x, y in ((-0.15, 0.46), (0.15, 0.46), (-0.14, 0.86), (0.14, 0.86)):
        m.box(0.14, 0.13, 0.04).at(x, y, 0.165).paint("inkIndigo")
        m.box(0.03, 0.09, 0.03).at(x + 0.02, y + 0.11, 0.18).paint("paintWhite")
    # A lamp on his belt, which is lit at noon.
    m.box(0.16, 0.2, 0.16).at(-0.33, 0.52, 0.08).paint("lantern").use("flame")
    m.box(0.2, 0.04, 0.2).at(-0.33, 0.72, 0.08).paint("brass")
    m.box(0.2, 0.04, 0.2).at(-0.33, 0.49, 0.08).paint("brass")
    arm(m, 1, "clothNavy", "skinLight", width=0.44, thick=0.13, forward=24, bend=16)
    arm(m, -1, "clothNavy", "skinLight", width=0.44, thick=0.13, forward=8, out=8, bend=30)


@head_of("amos")
def amos_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    m.box(0.09, 0.15, 0.11).at(0, 0.12, FRONT + 0.04).paint("blush")
    # A moustache singed shorter on one side.
    m.box(0.2, 0.08, 0.06).at(-0.09, 0.07, FRONT + 0.02).paint("hairGrey")
    m.box(0.11, 0.06, 0.06).at(0.07, 0.08, FRONT + 0.02).paint("hairGrey")
    for x in (-0.12, 0.12):
        m.box(0.12, 0.05, 0.05).at(x, 0.34, FRONT).paint("hairGrey")
    m.box(HEAD + 0.02, 0.2, 0.12).at(0, 0.14, -0.18).paint("hairGrey")
    # A tall hat with a stub of candle on the brim.
    m.cylinder(0.36, 0.05, 10).at(0, 0.46, 0).paint("voidBlack")
    m.lathe([(0.23, 0.5), (0.21, 0.72), (0.25, 0.88)], 9).paint("voidBlack")
    m.lathe([(0.236, 0.51), (0.23, 0.59)], 9).paint("canvasRed")
    m.cylinder(0.05, 0.12, 6).at(0.2, 0.51, 0.2).paint("paintWhite")
    m.box(0.04, 0.08, 0.04).at(0.2, 0.63, 0.2).paint("lantern").use("flame")


@townsperson("cordelia")
def cordelia(m, v):
    """Cordelia Trove: small, upright, sleeve guards, a string of labels round her neck, one odd glove."""
    legs(m, "clothTeal", "post", leg=0.2)
    m.box(0.56, 0.6, 0.42).at(0, 0.14, 0).paint("clothTeal")
    body(m, "wallPink", width=0.46, depth=0.32)
    m.box(0.5, 0.1, 0.36).at(0, HIP - 0.02, 0).paint("roofDark")
    for i in range(5):
        m.box(0.1, 0.13, 0.02).tilt(z=(i - 2) * 8).at(-0.18 + i * 0.09, HIP + 0.24 - 0.03 * (2 - abs(i - 2)), 0.17).paint("fishBlue")
    arm(m, 1, "wallPink", "clothNavy", width=0.46, thick=0.14, forward=34, bend=62)
    arm(m, -1, "wallPink", "skinDark", width=0.46, thick=0.14, forward=34, bend=62)
    # A ledger held against her.
    m.box(0.36, 0.28, 0.07).tilt(x=-24).at(0, 0.84, 0.34).paint("roofDark")


@head_of("cordelia")
def cordelia_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    # Half-moon glasses, and another pair up in her hair that she has reported missing.
    for x in (-0.11, 0.11):
        m.box(0.15, 0.05, 0.03).at(x, 0.2, FRONT + 0.02).paint("sunGold")
        m.box(0.15, 0.06, 0.03).at(x, 0.47, FRONT - 0.04).paint("brass")
    m.box(0.12, 0.035, 0.03).at(0, 0.09, FRONT).paint("coralDark")
    m.box(HEAD + 0.05, 0.14, 0.47).at(0, 0.38, -0.01).paint("hairDark")
    m.box(HEAD + 0.05, 0.3, 0.12).at(0, 0.16, -0.19).paint("hairDark")
    m.ball(0.17).at(0, 0.46, -0.12).paint("hairDark")
    m.box(0.34, 0.04, 0.04).tilt(z=14).at(0, 0.64, -0.12).paint("fishBlue")


@bobber("drowned-lamp")
def drowned_lamp(m, v):
    """A square lamp of green bronze, up to its waist in the water, a gold light in it."""
    m.box(0.26, 0.06, 0.26).at(0, -0.14, 0).paint("bronzeDark")
    m.box(0.2, 0.28, 0.2).at(0, -0.08, 0).paint("lantern").use("flame")
    for x in (-0.11, 0.11):
        for z in (-0.11, 0.11):
            m.box(0.045, 0.3, 0.045).at(x, -0.09, z).paint("bronze")
    m.box(0.29, 0.05, 0.29).at(0, 0.2, 0).paint("bronzeDark")
    m.pyramid(0.26, 0.13, 0.26).at(0, 0.25, 0).paint("bronze")
    m.box(0.05, 0.07, 0.05).at(0, 0.36, 0).paint("sunGold")
    m.box(0.15, 0.05, 0.04).tilt(z=20).at(-0.05, -0.02, 0.13).paint("fenMoss")
