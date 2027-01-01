"""
The people of Duskquill Castle (task 5.143), made as those in townsfolk.py are: the porter, whoever sells the
robes, the head, three professors and the keeper of the great library. All of them have ink on something.
"""

import math

from townsfolk import FRONT, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson


def gown(m, main, edge, wide=0.36, low=0.12):
    """A robe down to the shoes, open in front over what is worn under it, with a band along its hem."""
    m.lathe([(wide, low), (wide * 0.8, HIP), (wide * 0.72, HIP + 0.3), (wide * 0.55, HIP + 0.52)], 10).paint(main)
    m.lathe([(wide + 0.012, low - 0.01), (wide + 0.005, low + 0.07)], 10).paint(edge)
    m.lathe([(wide * 0.74, HIP + 0.44), (wide * 0.8, HIP + 0.5), (wide * 0.5, HIP + 0.58)], 10).paint(edge)


def spectacles(m, colour="crownGold", y=0.3, r=0.08):
    for s in (-1, 1):
        m.lathe([(r - 0.014, 0), (r, 0), (r, 0.02), (r - 0.014, 0.02)], 8).tilt(x=90).at(s * 0.11, y, FRONT + 0.03).paint(colour)
    m.box(0.07, 0.018, 0.02).at(0, y, FRONT + 0.03).paint(colour)


@townsperson("bertram-wicket")
def bertram(m, v):
    """Bertram Wicket, the porter: a long coat with two rows of buttons, more keys than doors, and a lantern that is lit by day as well."""
    legs(m, "clothNavy", "bootLeatherDark", leg=0.19)
    m.lathe([(0.37, 0.24), (0.31, HIP), (0.29, HIP + 0.32), (0.2, HIP + 0.52)], 9).paint("clothNavy")
    m.lathe([(0.315, HIP - 0.02), (0.315, HIP + 0.07)], 9).paint("bootLeather")
    for s in (-1, 1):
        for i in range(4):
            m.ball(0.028).at(s * 0.1, 0.44 + i * 0.13, 0.3 - i * 0.018).paint("crownGold")
        m.box(0.18, 0.04, 0.2).at(s * 0.26, HIP + 0.47, 0).paint("crownGoldDark")
    # The ring of keys.
    m.lathe([(0.1, 0), (0.125, 0), (0.125, 0.025), (0.1, 0.025)], 10).tilt(x=80).at(-0.24, HIP - 0.08, 0.24).paint("iron")
    for i in range(5):
        a = (i - 2) * 0.42
        m.box(0.03, 0.17, 0.02).tilt(z=math.degrees(a) * 0.7).at(-0.24 + math.sin(a) * 0.12, HIP - 0.36 + (i % 2) * 0.03, 0.27).paint(("brass", "iron", "crownGold")[i % 3])
    arm(m, -1, "clothNavy", "skinLight", width=0.56, thick=0.17, forward=6, out=14, bend=20)
    hand = arm(m, 1, "clothNavy", "skinLight", width=0.56, thick=0.17, forward=30, out=12, bend=66)
    with hand, m.group() as lantern:
        m.box(0.16, 0.03, 0.16).paint("iron")
        m.box(0.12, 0.17, 0.12).at(0, 0.03, 0).paint("lantern").use("lamp")
        m.pyramid(0.19, 0.1, 0.19).at(0, 0.2, 0).paint("iron")
    lantern.at(0, -0.66, 0.05).tilt(x=96)


@head_of("bertram-wicket")
def bertram_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    m.box(0.1, 0.09, 0.07).at(0, 0.18, FRONT + 0.01).paint("blush")
    # A moustache that goes ahead of him through every door.
    for s in (-1, 1):
        m.box(0.2, 0.075, 0.07).tilt(z=s * -14).at(s * 0.1, 0.1, FRONT + 0.02).paint("hairGrey")
        m.box(0.07, 0.16, 0.05).at(s * 0.25, 0.14, 0.06).paint("hairGrey")
    m.cylinder(0.27, 0.14, 10, top=0.29).at(0, 0.4, 0).paint("clothNavy")
    m.lathe([(0.285, 0.4), (0.29, 0.45)], 10).paint("crownGold")
    m.box(0.34, 0.03, 0.17).tilt(x=12).at(0, 0.39, 0.29).paint("iron")


@townsperson("letitia-bodkin")
def letitia(m, v):
    """Letitia Bodkin, who has a needle for everything: a plum dress, a tape round the neck, pins on the wrist and half a gown over the arm."""
    legs(m, "duskPlum", "bootLeather", leg=0.16)
    m.lathe([(0.44, 0.12), (0.34, 0.4), (0.24, HIP + 0.04), (0.27, HIP + 0.3), (0.18, HIP + 0.5)], 10).paint("duskPlum")
    m.box(0.36, 0.42, 0.06).at(0, 0.2, 0.3).tilt(x=-10).paint("duskPage")
    for s in (-1, 1):
        m.box(0.06, 0.44, 0.03).tilt(z=s * 9).at(s * 0.1, HIP + 0.08, 0.235).paint("sunGold")
        for i in range(4):
            m.box(0.05, 0.012, 0.035).at(s * (0.13 - i * 0.015), HIP + 0.12 + i * 0.09, 0.245).paint("inkIndigo")
    hand = arm(m, -1, "duskPlumLight", "skinDark", width=0.5, forward=28, out=10, bend=80)
    with hand:
        m.box(0.12, 0.5, 0.34).at(0, -0.44, 0).paint("canvasBlue")
        m.box(0.13, 0.06, 0.36).at(0, -0.46, 0).paint("crownGold")
        m.lathe([(0.1, -0.1), (0.1, -0.02)], 7).paint("coralRed")
    hand = arm(m, 1, "duskPlumLight", "skinDark", width=0.5, forward=60, out=10, bend=50)
    with hand:
        m.cylinder(0.014, 0.34, 4).tilt(x=60).at(0, -0.36, 0.05).paint("sparkWhite")


@head_of("letitia-bodkin")
def letitia_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairDark", back=0.28)
    # A great round bun that is a cushion for pins too.
    m.ball(0.2, 2).at(0, 0.6, -0.08).paint("hairDark")
    m.lathe([(0.17, 0.44), (0.17, 0.5)], 9).at(0, 0, -0.06).paint("coralRed")
    for i in range(6):
        a = i / 6 * math.tau
        m.box(0.012, 0.13, 0.012).tilt(x=math.cos(a) * 50, z=-math.sin(a) * 50).at(math.sin(a) * 0.15, 0.7, -0.08 + math.cos(a) * 0.15).paint("sparkWhite")
        m.ball(0.026).at(math.sin(a) * 0.26, 0.79, -0.08 + math.cos(a) * 0.26).paint(("sunGold", "coralRed", "glassGreen")[i % 3])
    spectacles(m, "brass", 0.27, 0.07)


@townsperson("dame-hildegard-marl")
def hildegard(m, v):
    """Dame Hildegard Marl, the head: tall and upright in a gown of midnight with a gold hem, a chain of office, and a stick she does not lean on."""
    legs(m, "nightDeep", "iron", leg=0.16)
    gown(m, "nightDeep", "crownGold", 0.4, 0.08)
    m.box(0.17, 0.66, 0.05).at(0, 0.2, 0.3).tilt(x=-7).paint("duskPlum")
    for i in range(9):
        a = (i - 4) * 0.3
        m.ball(0.032).at(math.sin(a) * 0.24, HIP + 0.36 - math.cos(a) * 0.14, 0.235 - abs(a) * 0.05).paint("crownGoldLight")
    m.lathe([(0.0, 0), (0.075, 0), (0.075, 0.03), (0, 0.03)], 8).tilt(x=84).at(0, HIP + 0.14, 0.26).paint("crownGold")
    m.ball(0.03).at(0, HIP + 0.14, 0.31).paint("paneViolet")
    for s in (-1, 1):
        m.lathe([(0.17, -0.16), (0.1, 0.12)], 8).at(s * 0.3, HIP + 0.3, 0).paint("nightDeep")
    arm(m, -1, "nightDeep", "skinLight", width=0.54, forward=20, out=8, bend=86)
    hand = arm(m, 1, "nightDeep", "skinLight", width=0.54, forward=36, out=10, bend=50)
    with hand, m.group() as stick:
        m.cylinder(0.026, 1.26, 6).at(0, -1.0, 0).paint("duskSlateDark")
        m.ball(0.075, 1).at(0, 0.3, 0).paint("crownGold")
        m.lathe([(0.04, 0.16), (0.045, 0.24)], 6).paint("crownGoldDark")
    stick.at(0, -0.32, 0.05).tilt(x=86)


@head_of("dame-hildegard-marl")
def hildegard_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    hair_cap(m, "sparkWhite", back=0.3)
    # White hair drawn up high, and a pen in it that has been missed since spring.
    m.lathe([(0.24, 0.4), (0.2, 0.54), (0.24, 0.66), (0.14, 0.78), (0.0, 0.81)], 9).at(0, 0, -0.05).paint("sparkWhite")
    m.lathe([(0.225, 0.5), (0.225, 0.55)], 9).at(0, 0, -0.05).paint("crownGold")
    m.box(0.022, 0.46, 0.022).tilt(z=62).at(0.2, 0.55, -0.02).paint("canvasBlue")
    m.box(0.09, 0.22, 0.02).tilt(z=62).at(-0.18, 0.75, -0.02).paint("cloudBlue")
    for s in (-1, 1):
        m.box(0.12, 0.028, 0.04).tilt(z=s * 16).at(s * 0.12, 0.37, FRONT).paint("hairGrey")
        m.ball(0.035).at(s * 0.28, 0.12, 0.02).paint("crownGoldLight")
    m.box(0.11, 0.022, 0.03).at(0, 0.1, FRONT).paint("coralDark")


@townsperson("philippa-quire")
def philippa(m, v):
    """Philippa Quire, who teaches enchanting: a violet gown with signs along the hem that glow a little, sleeves rolled up and a burn on each cuff."""
    legs(m, "nightViolet", "bootLeather", leg=0.17)
    gown(m, "nightViolet", "duskPlumLight", 0.37, 0.12)
    for i in range(10):
        a = i / 10 * math.tau
        m.box(0.05, 0.07, 0.02).turn(math.degrees(a)).at(math.sin(a) * 0.365, 0.25, math.cos(a) * 0.365).paint("paneViolet").use("glow")
        m.box(0.1, 0.022, 0.02).turn(math.degrees(a)).at(math.sin(a) * 0.36, 0.3 + 0.03 * (i % 2), math.cos(a) * 0.36).paint("paneViolet").use("glow")
    hand = arm(m, -1, "nightViolet", "skinTan", width=0.5, forward=40, out=16, bend=74)
    with hand:
        m.lathe([(0.09, -0.14), (0.1, -0.06)], 7).paint("iron")
        m.box(0.24, 0.32, 0.03).at(0, -0.48, 0.03).paint("duskPage")
        for i in range(3):
            m.box(0.14 - i * 0.03, 0.02, 0.04).at(0, -0.42 + i * 0.09, 0.03).paint("inkIndigo")
    hand = arm(m, 1, "nightViolet", "skinTan", width=0.5, forward=74, out=20, bend=36)
    with hand:
        m.lathe([(0.09, -0.14), (0.1, -0.06)], 7).paint("iron")
        m.ball(0.07).at(0, -0.46, 0.06).paint("snowViolet").use("glow")
        for i in range(3):
            a = i / 3 * math.tau
            m.ball(0.028).at(math.sin(a) * 0.14, -0.48, 0.06 + math.cos(a) * 0.14).paint("sparkWhite").use("glow")


@head_of("philippa-quire")
def philippa_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.13)
    hair_cap(m, "hairDark", back=0.36)
    # Short dark hair, and one lock of it white and still a little warm.
    for i in range(7):
        a = (i - 3) * 0.42
        m.box(0.13, 0.3, 0.1).at(math.sin(a) * 0.27, 0.12, -math.cos(a) * 0.23).paint("hairDark")
    m.box(0.09, 0.26, 0.06).tilt(z=-14).at(0.17, 0.24, FRONT - 0.03).paint("sparkWhite")
    m.lathe([(0.275, 0), (0.28, 0.045)], 10).at(0, 0.4, -0.01).paint("paneViolet")
    for s in (-1, 1):
        m.box(0.12, 0.035, 0.04).tilt(z=s * -10).at(s * 0.12, 0.42, FRONT - 0.02).paint("hairDark")


@townsperson("bartholomew-scald")
def bartholomew(m, v):
    """Bartholomew Scald, who teaches potions: broad, in a bottle-green coat under an apron of every colour that has ever boiled over, and a ladle."""
    legs(m, "duskBottle", "bootLeatherDark", leg=0.21)
    body(m, "duskBottle", width=0.66, depth=0.42, belt="bootLeather")
    m.ball(0.29, 2).scale(1, 0.86, 0.8).at(0, HIP - 0.06, 0.1).paint("duskBottle")
    m.box(0.48, 0.74, 0.06).at(0, 0.14, 0.34).paint("canvas")
    for x, y, r, c in ((-0.12, 0.3, 0.07, "paneViolet"), (0.1, 0.5, 0.055, "glassGreen"), (0.13, 0.26, 0.08, "lavaOrange"), (-0.1, 0.62, 0.045, "coralRed"), (0.02, 0.4, 0.035, "inkIndigo")):
        m.cylinder(r, 0.02, 7).tilt(x=90).at(x, y, 0.365).paint(c)
    # Small bottles along his belt.
    for i, c in enumerate(("glassGreen", "paneAmber", "paneViolet")):
        m.lathe([(0.045, 0), (0.05, 0.09), (0.02, 0.12), (0.02, 0.16)], 6).at(-0.3 + i * 0.02, HIP - 0.08, 0.16 - i * 0.12).paint(c)
    arm(m, -1, "duskBottleLight", "skinLight", width=0.64, thick=0.2, forward=14, out=24, bend=76)
    hand = arm(m, 1, "duskBottleLight", "skinLight", width=0.64, thick=0.2, forward=48, out=12, bend=54)
    with hand, m.group() as ladle:
        m.cylinder(0.024, 0.9, 5).at(0, -0.22, 0).paint("boxWood")
        m.lathe([(0.0, 0), (0.09, 0.02), (0.12, 0.1), (0.1, 0.1), (0.0, 0.05)], 8).at(0, 0.64, 0).paint("wetCopper")
        m.ball(0.07).at(0, 0.73, 0).paint("glassGreen").use("glow")
    ladle.at(0, -0.36, 0.05).tilt(x=90)


@head_of("bartholomew-scald")
def bartholomew_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    m.box(0.11, 0.1, 0.08).at(0, 0.18, FRONT + 0.01).paint("blush")
    # A big red beard with one side shorter since Tuesday, and no eyebrows at all.
    for i in range(9):
        a = (i - 4) * 0.3
        long = 0.24 if i < 5 else 0.13
        m.box(0.12, long, 0.1).at(math.sin(a) * 0.24, 0.13 - long, 0.06 + math.cos(a) * 0.16).paint("hairGinger")
    for s in (-1, 1):
        m.box(0.13, 0.06, 0.06).tilt(z=s * -18).at(s * 0.08, 0.1, FRONT + 0.03).paint("hairGinger")
    for i in range(7):
        a = (i - 3) * 0.5
        m.ball(0.1).at(math.sin(a) * 0.25, 0.32, -math.cos(a) * 0.2).paint("hairGinger")
    m.lathe([(0.285, 0.38), (0.285, 0.44)], 10).at(0, 0, -0.02).paint("bootLeather")
    for s in (-1, 1):
        m.cylinder(0.08, 0.07, 8).tilt(x=76).at(s * 0.1, 0.42, FRONT - 0.03).paint("brass")
        m.cylinder(0.058, 0.03, 8).tilt(x=76).at(s * 0.1, 0.43, FRONT + 0.04).paint("glassPale")


@townsperson("selina-almagest")
def selina(m, v):
    """Selina Almagest, who teaches the stars and sleeps by day when nobody asks: a shawl of night over a grey gown, slippers, and a brass spyglass."""
    legs(m, "duskStone", "coralPink", leg=0.17)
    gown(m, "duskStone", "duskStonePale", 0.36, 0.14)
    m.lathe([(0.37, HIP + 0.02), (0.33, HIP + 0.26), (0.2, HIP + 0.54)], 10).paint("nightDeep")
    for i in range(12):
        a = i * 2.4
        y = HIP + 0.07 + (i % 4) * 0.1
        r = 0.37 - (y - HIP) * 0.24
        m.ball(0.024, 0).at(math.sin(a) * r, y, math.cos(a) * r).paint("sunGold" if i % 3 else "sparkWhite").use("glow")
    for i in range(9):
        a = i / 9 * math.tau
        m.box(0.03, 0.1, 0.02).at(math.sin(a) * 0.37, HIP - 0.06, math.cos(a) * 0.37).paint("crownGold")
    arm(m, -1, "nightDeep", "skinDark", width=0.5, forward=22, out=10, bend=78)
    hand = arm(m, 1, "nightDeep", "skinDark", width=0.5, forward=62, out=12, bend=54)
    with hand, m.group() as glass:
        for i, (r, long) in enumerate(((0.065, 0.2), (0.052, 0.18), (0.04, 0.16))):
            m.cylinder(r, long, 8).at(0, i * 0.18 - 0.1, 0).paint(("brass", "canvasBlue", "brass")[i])
        m.lathe([(0.075, -0.12), (0.075, -0.07)], 8).paint("crownGoldDark")
    glass.at(0, -0.36, 0.05).tilt(x=70)


@head_of("selina-almagest")
def selina_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.09)
    hair_cap(m, "hairGrey", back=0.3)
    # Hair like a cloud with the stars already in it.
    for i in range(12):
        a = i / 12 * math.tau
        if math.cos(a) > 0.75:
            continue
        m.ball(0.16, 1).at(math.sin(a) * 0.29, 0.34 + 0.09 * (i % 2), math.cos(a) * 0.24 - 0.08).paint("hairGrey" if i % 3 else "duskStonePale")
    for i in range(5):
        a = (i - 2) * 0.55
        m.ball(0.034, 0).at(math.sin(a) * 0.34, 0.58 + 0.03 * (i % 2), 0.06 - abs(a) * 0.1).paint("sunGold").use("glow")
    spectacles(m, "crownGold", 0.28, 0.095)


@townsperson("crispian-foxing")
def crispian(m, v):
    """Crispian Foxing, who keeps the great library: thin and bent like a reading lamp, in a waistcoat the colour of old bindings, felt over the shoes, and books to the chin."""
    legs(m, "duskSlateDark", "duskPageShade", leg=0.15)
    body(m, "duskOchre", width=0.46, depth=0.3, belt="duskOxblood")
    for s in (-1, 1):
        m.box(0.13, 0.42, 0.04).tilt(z=s * 5).at(s * 0.13, HIP + 0.06, 0.16).paint("duskOxblood")
    m.box(0.12, 0.08, 0.05).at(0, HIP + 0.44, 0.19).paint("inkIndigo")
    for s in (-1, 1):
        arm(m, s, "duskPage", "skinLight", width=0.46, thick=0.13, forward=26, out=4, bend=72)
    y = HIP - 0.06
    for i, (wide, high, deep, colour) in enumerate(((0.44, 0.11, 0.3, "duskOxblood"), (0.38, 0.08, 0.28, "duskBottle"), (0.42, 0.12, 0.26, "duskIndigo"), (0.34, 0.07, 0.27, "duskGilt"))):
        with m.group() as book:
            m.box(wide, high, deep).paint(colour)
            m.box(wide - 0.04, high - 0.03, deep).at(0.03, 0.015, -0.02).paint("duskPage")
        book.turn((-1) ** i * (3 + 2 * i)).at(0, y, 0.44)
        y += high


@head_of("crispian-foxing")
def crispian_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.12)
    m.box(0.07, 0.13, 0.09).at(0, 0.16, FRONT + 0.02).paint("skinLight")
    # Bald on top; what is left stands out at the sides like the pages of a book that got wet.
    for s in (-1, 1):
        for i in range(4):
            m.box(0.2, 0.04, 0.13).tilt(z=s * (24 - i * 16)).at(s * 0.32, 0.22 + i * 0.055, -0.05).paint("hairGinger" if i % 2 else "duskOchreLight")
        m.box(0.12, 0.03, 0.04).tilt(z=s * 12).at(s * 0.12, 0.4, FRONT).paint("hairGinger")
    spectacles(m, "iron", 0.25, 0.065)
    m.box(0.03, 0.3, 0.03).tilt(z=78).at(0.36, 0.3, 0.06).paint("sunGold")
