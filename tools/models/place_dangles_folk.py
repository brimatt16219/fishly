"""
The first two people of the Dangles (task 5.68.1), made as those in townsfolk.py are:
a harbour master without water, and the inspector of a hook.
"""

from townsfolk import FRONT, HEAD, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson


@townsperson("aloysius")
def aloysius(m, v):
    """Commander Aloysius Tether: a coat with all its buttons, one hand to his cap, a glass under his arm."""
    legs(m, "paintWhite", "clothNavy")
    m.box(0.62, 0.36, 0.42).at(0, HIP - 0.26, 0).paint("clothNavy")
    body(m, "clothNavy", 0.58, 0.36, belt="paintWhite")
    for x in (-0.12, 0.12):
        for y in (0.78, 0.94, 1.1):
            m.box(0.07, 0.07, 0.04).at(x, y, 0.19).paint("bellGold")
    for s in (-1, 1):
        m.box(0.24, 0.08, 0.34).at(s * 0.32, 1.2, 0).paint("bellGold")
    arm(m, 1, "clothNavy", "skinMid", 0.58, forward=120, out=30, bend=60)
    arm(m, -1, "clothNavy", "skinMid", 0.58, forward=16, bend=70)
    m.box(0.12, 0.12, 0.7).at(-0.4, 0.86, 0.14).paint("brass")


@head_of("aloysius")
def aloysius_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.08)
    beard(m, "hairGrey", 0.12)
    m.box(HEAD + 0.12, 0.14, 0.52).at(0, 0.4, 0).paint("clothNavy")
    m.box(HEAD + 0.2, 0.14, 0.58).at(0, 0.52, 0).paint("paintWhite")
    m.box(HEAD + 0.02, 0.05, 0.18).at(0, 0.38, 0.3).paint("hairDark")
    m.box(0.12, 0.12, 0.04).at(0, 0.44, 0.27).paint("bellGold")


@townsperson("hubert")
def hubert(m, v):
    """Hubert Barb: a long grey dust coat with pencils in its pocket, a hammer to tap the hook with, a book of stamps."""
    legs(m, "stormSlateDark", "bootLeather")
    m.box(0.56, 0.42, 0.38).at(0, HIP - 0.34, 0).paint("dustShade")
    body(m, "dustShade", 0.52, 0.32)
    m.box(0.16, 0.5, 0.04).at(0, HIP, 0.16).paint("parasolRed")
    for x in (0.14, 0.19):
        m.box(0.03, 0.16, 0.03).at(x, 1.0, 0.18).paint("lampYellow")
    right = arm(m, 1, "dustShade", "skinDark", 0.52, forward=50, bend=50)
    with right:
        m.box(0.05, 0.5, 0.05).at(0, -0.7, 0.0).paint("plank")
        m.box(0.24, 0.12, 0.1).at(0, -0.24, 0.0).paint("iron")
    left = arm(m, -1, "dustShade", "skinDark", 0.52, forward=30, bend=70)
    with left:
        m.box(0.06, 0.34, 0.28).at(0, -0.7, 0.06).paint("inkRed")


@head_of("hubert")
def hubert_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.07)
    hair_cap(m, "hairDark", 0.1, 0.24)
    m.box(0.44, 0.05, 0.03).at(0, 0.27, FRONT + 0.02).paint("brass")
    for x in (-0.11, 0.11):
        m.box(0.16, 0.03, 0.05).at(x, 0.18, FRONT + 0.02).paint("brass")
    m.box(0.24, 0.05, 0.05).at(0, 0.12, FRONT).paint("hairDark")
