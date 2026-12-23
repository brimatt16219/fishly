"""
The people of the Near Isles (task 4.2), made as those in townsfolk.py are:
a body and a head for each, facing +z.
"""

import math

from townsfolk import FRONT, HEAD, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

# --- Win Puddock, who is sure it is about to stop --------------------------------------------


@townsperson("win")
def win(m, v):
    """Win Puddock: dressed for the beach, wet through, a parasol folded under one arm."""
    for x in (-0.11, 0.11):
        m.box(0.16, 0.5, 0.17).at(x, 0.08, 0).paint("skinMid")
        m.box(0.18, 0.06, 0.3).at(x, 0, 0.04).paint("coralOrange")
        m.box(0.14, 0.05, 0.05).at(x, 0.08, 0.1).paint("coralOrange")
    # A summer frock with a hem that drips.
    m.lathe([(0.42, 0.38), (0.36, 0.56), (0.27, HIP + 0.1)], 9).paint("coralYellow")
    m.lathe([(0.44, 0.34), (0.42, 0.42)], 9).paint("ivoryLight")
    body(m, "coralYellow", width=0.48, depth=0.3)
    m.box(0.5, 0.08, 0.32).at(0, HIP + 0.02, 0).paint("coralPink")
    for x, y in ((-0.13, 0.82), (0.1, 0.92), (0.15, 0.76), (-0.06, 1.06)):
        m.box(0.07, 0.07, 0.03).at(x, y, 0.15).paint("ivoryLight")
    # One hand held out, palm up, feeling for the last drop.
    arm(m, 1, "coralYellow", "skinMid", width=0.48, thick=0.14, forward=48, bend=38, upper=0.22, lower=0.36)
    hand = arm(m, -1, "coralYellow", "skinMid", width=0.48, thick=0.14, forward=14, bend=72, upper=0.22, lower=0.34)
    with hand, m.group() as parasol:
        m.cylinder(0.03, 1.1, 5).at(0, -0.4, 0).paint("trunk")
        m.lathe([(0.03, -0.3), (0.11, 0.1), (0.06, 0.52)], 7).paint("canvasBlue")
        m.lathe([(0.075, -0.06), (0.12, 0.04), (0.11, 0.14)], 7).paint("ivoryLight")
    parasol.at(0, -0.26, 0.0).tilt(x=30)


@head_of("win")
def win_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.12)
    hair_cap(m, "hairGrey", back=0.34)
    for x in (-0.13, 0.13):
        m.box(0.09, 0.06, 0.03).at(x, 0.13, FRONT).paint("blush")
    m.box(0.16, 0.04, 0.03).at(0, 0.1, FRONT).paint("coralRed")
    # A straw hat with a wide brim that has given up at the edges, and a daisy.
    m.lathe([(0.47, 0.46), (0.4, 0.55), (0.27, 0.56)], 10).paint("rope")
    m.lathe([(0.26, 0.54), (0.24, 0.74), (0.14, 0.8)], 9).paint("woodPale")
    m.lathe([(0.272, 0.56), (0.265, 0.63)], 9).paint("coralPink")
    m.cylinder(0.09, 0.05, 7).tilt(x=80).at(0.12, 0.6, 0.25).paint("ivoryLight")
    m.box(0.06, 0.06, 0.04).at(0.12, 0.57, 0.3).paint("sunGold")


# --- Alder Gamp, who is sure it is not ---------------------------------------------------------


@townsperson("alder")
def alder(m, v):
    """Alder Gamp: oilskins to the ankle, a sou'wester, and an umbrella over that."""
    for x in (-0.13, 0.13):
        m.box(0.2, 0.3, 0.2).at(x, 0, 0).paint("clothNavy")
        m.box(0.21, 0.1, 0.3).at(x, 0, 0.05).paint("clothNavy")
    m.lathe([(0.4, 0.2), (0.35, 0.6), (0.31, HIP + 0.1)], 8).paint("clothGreen")
    body(m, "clothGreen", width=0.56, depth=0.36)
    m.box(0.04, 1.0, 0.02).at(0, 0.26, 0.36).tilt(x=-9).paint("pineDark")
    for y in (0.72, 0.9, 1.08):
        m.box(0.12, 0.05, 0.03).at(0, y, 0.19).paint("brass")
    # A scarf, wound twice, and a slate pencil behind a button.
    m.box(0.42, 0.14, 0.38).at(0, HIP + 0.56, 0).paint("canvasRed")
    m.box(0.14, 0.42, 0.05).at(0.12, HIP + 0.2, 0.2).paint("canvasRed")
    arm(m, 1, "clothGreen", "clothNavy", width=0.56, thick=0.17, forward=20, bend=80)
    hand = arm(m, -1, "clothGreen", "clothNavy", width=0.56, thick=0.17, forward=30, bend=92)
    with hand, m.group() as brolly:
        m.cylinder(0.03, 1.5, 5).at(0, -0.2, 0).paint("trunk")
        for i in range(8):
            a, b = i / 8 * math.tau, (i + 1) / 8 * math.tau
            corner = lambda angle, r, y: (r * math.cos(angle), y, r * math.sin(angle))
            m.loft(
                [
                    [corner(a, 0.62, 1.0), corner(b, 0.62, 1.0), corner(b, 0.6, 0.95), corner(a, 0.6, 0.95)],
                    [(0, 1.34, 0)] * 4,
                ]
            ).paint("clothNavy" if i % 2 else "roofBlue")
        m.cylinder(0.03, 0.12, 5, top=0.01).at(0, 1.32, 0).paint("brass")
    # Upright, whatever the arm does.
    brolly.at(0, -0.3, 0.02).tilt(x=122)


@head_of("alder")
def alder_head(m, v):
    skull(m, "skinDark")
    eyes(m, y=0.26, height=0.07)
    for x in (-0.12, 0.12):
        m.box(0.14, 0.05, 0.03).at(x, 0.31, FRONT + 0.01).tilt(z=10 if x > 0 else -10).paint("hairGrey")
    m.box(0.34, 0.1, 0.05).at(0, 0.07, FRONT).paint("hairGrey")
    m.box(0.1, 0.12, 0.08).at(0, 0.15, FRONT + 0.02).paint("skinDark")
    # The sou'wester: its brim longer behind, where it runs off.
    m.box(0.54, 0.05, 0.42).at(0, 0.42, 0.06).paint("clothMustard")
    m.box(0.52, 0.05, 0.4).tilt(x=-24).at(0, 0.36, -0.32).paint("clothMustard")
    m.lathe([(0.27, 0.44), (0.26, 0.56), (0.15, 0.66)], 8).paint("clothMustard")


# --- Berrin Hobday, who let the fire out -------------------------------------------------------


@townsperson("berrin")
def berrin(m, v):
    """Berrin Hobday, retired smith: broad, sleeves rolled, a scorched apron, a small watering can."""
    legs(m, "clothGrey", "eye", leg=0.23)
    body(m, "canvas", width=0.68, depth=0.4, belt="door")
    # The apron, with old burns, and a flower in its pocket.
    m.box(0.56, 0.86, 0.05).at(0, 0.32, 0.22).paint("door")
    for x, y in ((-0.16, 0.44), (0.12, 0.6), (0.18, 0.4)):
        m.box(0.07, 0.06, 0.02).at(x, y, 0.25).paint("eye")
    m.box(0.24, 0.14, 0.04).at(-0.06, 0.86, 0.24).paint("trunk")
    m.box(0.03, 0.14, 0.03).at(-0.1, 0.98, 0.25).paint("leaves")
    m.ball(0.06).at(-0.1, 1.08, 0.25).paint("coralRed")
    for side in (-1, 1):
        m.box(0.07, 0.56, 0.42).at(side * 0.2, HIP + 0.05, 0).paint("post")
    arm(m, 1, "canvas", "skinTan", width=0.68, thick=0.21, out=6, forward=10, bend=20, upper=0.24, lower=0.36)
    hand = arm(m, -1, "canvas", "skinTan", width=0.68, thick=0.21, forward=24, bend=60, upper=0.24, lower=0.34)
    with hand, m.group() as can:
        m.cylinder(0.13, 0.2, 8).at(0, -0.24, 0).paint("bronze")
        m.box(0.03, 0.2, 0.03).at(0, -0.06, 0.0).paint("bronzeDark")
        m.box(0.04, 0.04, 0.26).at(0, -0.16, 0.2).tilt(x=-28).paint("bronze")
        m.cylinder(0.07, 0.05, 7).at(0, -0.06, 0.32).paint("bronzeDark")
    can.at(0, -0.36, 0.0).tilt(x=84)


@head_of("berrin")
def berrin_head(m, v):
    skull(m, "skinTan")
    eyes(m, y=0.28, height=0.07)
    for x in (-0.12, 0.12):
        m.box(0.15, 0.06, 0.04).at(x, 0.33, FRONT).paint("hairGrey")
    m.box(0.13, 0.13, 0.09).at(0, 0.17, FRONT + 0.02).paint("blush")
    # Bald, with what hair there is gone to the moustache.
    m.box(HEAD + 0.05, 0.2, 0.12).at(0, 0.14, -0.18).paint("hairGrey")
    for side in (-1, 1):
        m.box(0.05, 0.2, 0.2).at(side * 0.245, 0.14, -0.08).paint("hairGrey")
        m.box(0.26, 0.09, 0.09).at(side * 0.13, 0.1, FRONT + 0.03).tilt(z=side * 14).paint("hairGrey")
    m.box(0.2, 0.05, 0.04).at(0, 0.03, FRONT).paint("skinDark")
