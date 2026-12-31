"""
What Longwhile gives (task 5.141): its four rods, a clock and a wreath for the head, a clock for the
back, and three things for a house that has all the time in the world.
"""

import math

from character import back, hat, straps
from furniture import dyed, piece
from rods import TIP, bent, grip, length, plate, reel, ring_on, rod, shaft, stick
from wear_more import tint, trim

GOLD = "crownGoldLight"


def face(m, r, rim, paper="sparkWhite", hour=305, minute=60, sides=12, hands="inkIndigo"):
    """A clock face that looks towards +z, with its middle at the origin."""
    m.cylinder(r, 0.05, sides).tilt(x=90).at(0, 0, -0.03).paint(rim)
    m.cylinder(r * 0.84, 0.02, sides).tilt(x=90).at(0, 0, 0.015).paint(paper)
    for i in range(12):
        a = math.tau * i / 12
        big = i % 3 == 0
        m.box(r * (0.12 if big else 0.07), r * 0.13, 0.012).tilt(z=-math.degrees(a)).at(math.sin(a) * r * 0.66, math.cos(a) * r * 0.66, 0.038).paint(hands)
    for turn, long in ((hour, 0.42), (minute, 0.62)):
        m.box(r * 0.11, r * long, 0.014).tilt(z=-turn).at(0, 0, 0.05).paint(hands)
    m.cylinder(r * 0.1, 0.03, 6).tilt(x=90).at(0, 0, 0.05).paint(rim)


def side_face(m, z, y, r, rim, paper, thick=0.09, hands="inkIndigo", hour=305, minute=60):
    """A clock on a rod, to be read from both its sides."""
    for s in (-1, 1):
        with m.group() as one:
            face(m, r, rim, paper, hour, minute, 10, hands)
        one.turn(s * 90).at(s * thick / 2, y, z)


@rod("all-year-round-rod", 4)
def all_year_round_rod(m, v):
    """
    A living branch with a crook, and at the crook a little pocket sundial. In spring it blossoms, in
    summer it is in leaf and bears two cherries, in autumn it is all fire, in winter there is snow along it.
    """
    bark = ("birchBark", "boxWood", "boxWoodDark", "birchBark")[v]
    bent(m, [(0.02, 0), (0.4, 0.03), (0.78, -0.02), (1.14, 0.04), (TIP, 0)], bark, 0.05, 0.017, 6)
    twigs = [((0.5, 0.03), (0.66, 0.26)), ((0.74, -0.01), (0.94, -0.22)), ((0.96, 0.01), (1.14, 0.25)), ((1.18, 0.03), (1.36, -0.15))]
    for a, b in twigs:
        stick(m, a, b, bark, 0.026, 0.014, 4)
    if v == 0:
        for i, (_, (z, y)) in enumerate(twigs):
            for dz, dy, r, colour in ((0, 0, 0.085, "blossom"), (0.08, 0.05, 0.065, "blossomLight"), (-0.07, 0.05, 0.06, "blossomLight"), (0.02, -0.08, 0.055, "sparkWhite")):
                m.ball(r).at((i % 2 - 0.5) * 0.05, y + dy - r, z + dz).paint(colour)
            m.ball(0.024).at(0.08 if i % 2 else -0.08, y - 0.02, z + 0.02).paint("sunGold")
        for z, y in ((0.4, 0.09), (0.84, 0.06), (1.28, 0.08)):
            plate(m, [(z - 0.06, y - 0.03), (z, y + 0.05), (z + 0.08, y + 0.03), (z + 0.01, y - 0.03)], "leavesLight", 0.03)
    elif v == 1:
        for i, (_, (z, y)) in enumerate(twigs):
            for j, (dz, dy) in enumerate(((0, 0.03), (0.1, 0.0), (-0.09, 0.02), (0.02, -0.08))):
                plate(m, [(z + dz - 0.08, y + dy), (z + dz, y + dy + 0.065), (z + dz + 0.1, y + dy + 0.01), (z + dz, y + dy - 0.055)], ("leaves", "leavesLight", "shoreLeafDark", "leavesLight")[j], 0.05, (j % 2 - 0.5) * 0.09)
        for z, y in ((0.9, -0.38), (1.0, -0.36)):
            stick(m, (0.94, -0.22), (z, y + 0.06), "shoreLeafDark", 0.01, None, 3)
            m.ball(0.052).at(0, y - 0.05, z).paint("paintRed").use("glow")
    elif v == 2:
        for i, (_, (z, y)) in enumerate(twigs):
            for j, (dz, dy) in enumerate(((0, 0.03), (0.1, -0.01), (-0.09, 0.02), (0.02, -0.09))):
                plate(m, [(z + dz - 0.08, y + dy), (z + dz - 0.02, y + dy + 0.07), (z + dz + 0.1, y + dy + 0.02), (z + dz + 0.01, y + dy - 0.06)], ("maple", "mapleOrange", "mapleGold")[(i + j) % 3], 0.05, (j % 2 - 0.5) * 0.09)
        plate(m, [(0.52, -0.17), (0.57, -0.12), (0.64, -0.17), (0.58, -0.22)], "mapleGold", 0.03, 0.04)
        plate(m, [(1.08, -0.2), (1.14, -0.17), (1.18, -0.23), (1.11, -0.26)], "maple", 0.03, -0.04)
    else:
        for i in range(5):
            z = 0.36 + i * 0.22
            m.box(0.095, 0.045, 0.16).at(0, 0.035 + (0.02 if i % 2 else 0), z).paint("sparkWhite")
        for (za, ya), (z, y) in twigs:
            stick(m, ((za + z) / 2, (ya + y) / 2 + 0.03), (z, y + 0.03), "sparkWhite", 0.028, 0.02, 4)
            m.cone(0.022, 0.13, 5).tilt(x=180).at(0, y - 0.01, z).paint("iceBlue").use("glow")
        m.cone(0.028, 0.18, 5).tilt(x=180).at(0, -0.03, 0.62).paint("iceSheet").use("glow")
    side_face(m, 0.34, 0.15, 0.095, "crownGold", ("blossomLight", "sunGold", "mapleOrange", "iceSheet")[v], 0.07)
    stick(m, (0.34, 0.02), (0.34, 0.07), "crownGoldDark", 0.02, None, 4)
    grip(m, ("stormMossLight", "leaves", "maple", "shoreBlue")[v], 0.062)
    reel(m, "crownGold", ("blossom", "sunGold", "mapleGold", "sparkAqua")[v], 0.1, 0.24, -0.16)


@rod("left-with-a-neighbour-rod")
def neighbour_rod(m, v):
    """
    A letter box on a post, tipped over until it fishes: its flag is up, a letter looks out, and from
    the end hang three parcels in brown paper, each with somebody else's name on it.
    """
    shaft(m, 0.052, 0.02, ["paintWhite", "canvasBlue", "paintWhite"])
    # The box, with a round lid.
    m.box(0.2, 0.18, 0.42).at(0, -0.02, 0.66).paint("canvasRed")
    m.cylinder(0.1, 0.42, 10).tilt(x=90).at(0, 0.16, 0.45).paint("canvasRed")
    m.box(0.21, 0.19, 0.03).at(0, -0.02, 0.88).paint("parasolDark")
    m.box(0.16, 0.05, 0.015).at(0, 0.1, 0.9).paint("inkIndigo")
    m.box(0.13, 0.11, 0.1).at(0, 0.09, 0.93).tilt(x=-24).paint("sparkWhite")
    m.box(0.04, 0.04, 0.02).at(0.03, 0.14, 0.985).paint("paintRed")
    stick(m, (0.6, 0.1), (0.6, 0.4), "crownGold", 0.018, None, 4, 0.12)
    plate(m, [(0.6, 0.31), (0.6, 0.42), (0.78, 0.365)], GOLD, 0.025, 0.12)
    # What nobody was in for.
    for i, (z, drop, w, paper, string) in enumerate(((1.04, 0.14, 0.15, "boxWood", "canvasRed"), (1.24, 0.24, 0.19, "boxWoodLight", "fishBlue"), (1.42, 0.12, 0.12, "boxWood", "sparkWhite"))):
        stick(m, (z, 0.0), (z, -drop), "rope", 0.011, None, 3)
        m.box(w, w * 0.8, w * 1.05).at(0, -drop - w * 0.8, z).paint(paper)
        m.box(w * 0.18, w * 0.84, w * 1.09).at(0, -drop - w * 0.82, z).paint(string)
        m.box(w * 1.04, w * 0.84, w * 0.18).at(0, -drop - w * 0.82, z).paint(string)
        for s in (-1, 1):
            m.box(0.05, 0.03, 0.025).tilt(z=s * 26).at(s * 0.035, -drop + 0.01, z).paint(string)
    grip(m, "bootLeather", 0.064)
    ring_on(m, 1.0, "crownGold", 0.05, 0.045)
    reel(m, "crownGold", "canvasRed", 0.1, 0.24, -0.16)


@rod("in-that-order-rod")
def order_rod(m, v):
    """
    A brass cane with three signal lamps in a row, a small one, a middle one and a large one, each with
    as many notches as its number; a striker sits behind them, ready to go from one to the next.
    """
    shaft(m, 0.05, 0.02, ["inkIndigo", "wetCopperDark", "crownGold"])
    for i, (z, r, light) in enumerate(((0.56, 0.085, "lampRose"), (0.84, 0.105, "lampYellow"), (1.16, 0.13, "lampSky"))):
        y = 0.12 + i * 0.03
        stick(m, (z, 0.02), (z, y - r * 0.7), "crownGoldDark", 0.026, None, 5)
        m.lathe([(r * 0.75, -r), (r * 0.95, -r * 0.8), (r * 0.95, -r * 0.6)], 8).at(0, y, z).paint("wetCopperDark")
        m.lathe([(r * 0.78, -r * 0.6), (r * 0.86, 0), (r * 0.78, r * 0.6)], 8).at(0, y, z).paint(light).use("lamp")
        m.lathe([(r, r * 0.55), (r * 0.9, r * 0.75), (r * 0.3, r * 1.25), (0, r * 1.3)], 8).at(0, y, z).paint("wetCopper")
        m.ball(r * 0.2).at(0, y + r * 1.25, z).paint(GOLD)
        for s in (-1, 1):
            m.box(0.018, r * 1.3, 0.03).at(s * r * 0.88, y - r * 0.65, z).paint("wetCopperDark")
        # One notch, two, and three.
        for n in range(i + 1):
            m.box(0.12, 0.05, 0.022).at(0, -0.06, z + (n - i / 2) * 0.05).paint("sparkWhite")
    bent(m, [(0.34, 0.03), (0.36, 0.2), (0.44, 0.25)], "crownGold", 0.024, 0.018, 4)
    m.ball(0.045).at(0, 0.21, 0.46).paint("feltRed")
    grip(m, "wineFadedDark", 0.062)
    ring_on(m, 0.12, GOLD, 0.08, 0.04)
    ring_on(m, 1.4, GOLD, 0.045, 0.04)
    reel(m, "crownGold", "lampYellow", 0.1, 0.25, -0.16)


@rod("dark-at-noon-rod", 2)
def dark_at_noon_rod(m, v):
    """
    The showpiece. As a rule a dull old sundial of grey stone on a stick, with moss. In an eclipse it
    opens: a black sun a third of a metre wide with a crown of fire, a planet or two, and light in every crack.
    """
    c = 0.98
    if v == 0:
        c = 1.1
        shaft(m, 0.056, 0.022, ["stormSlateDark", "ruinDark", "stormSlateDark"])
        # The dial lies flat on a stub of its pillar, and its hand stands up on it like a sail.
        m.lathe([(0.13, 0.03), (0.1, 0.07), (0.15, 0.13)], 8).at(0, 0, c).paint("ruinDark")
        m.cylinder(0.29, 0.055, 12).at(0, 0.13, c).paint("ruinStone")
        m.cylinder(0.235, 0.012, 12).at(0, 0.182, c).paint("ruinDark")
        for i in range(12):
            a = math.tau * i / 12
            m.box(0.024, 0.02, 0.05 if i % 3 else 0.08).turn(math.degrees(a)).at(math.sin(a) * 0.245, 0.182, c + math.cos(a) * 0.245).paint("verdigris")
        plate(m, [(c - 0.2, 0.18), (c + 0.17, 0.18), (c + 0.17, 0.46)], "verdigris", 0.045, 0)
        for x, z in ((0.17, 0.12), (-0.12, -0.2), (0.05, 0.24)):
            m.box(0.12, 0.04, 0.1).at(x, 0.18, c + z).paint("ruinMoss")
        m.box(0.12, 0.05, 0.16).at(0, -0.075, c - 0.3).paint("ruinMoss")
        # A crack, and something bright very far down in it.
        for s in (-1, 1):
            m.box(0.012, 0.045, 0.03).at(s * 0.288, 0.135, c - 0.03).paint("emberMid").use("glow")
        m.box(0.02, 0.012, 0.2).turn(24).at(0.12, 0.19, c - 0.08).paint("emberMid").use("glow")
        grip(m, "clothGrey", 0.064)
        reel(m, "ruinDark", "ruinStone", 0.1, 0.24, -0.16)
        return
    shaft(m, 0.056, 0.022, ["inkIndigo", "voidBlack", "inkIndigo"])
    # The crown of fire: long rays and short, behind the black disc.
    for ring, (inner, outer, count, colour, thick) in enumerate(((0.2, 0.5, 9, "emberDeep", 0.03), (0.2, 0.4, 9, "emberGold", 0.045))):
        for i in range(count):
            a = math.tau * (i + ring * 0.5) / count
            far = outer * (1 if i % 2 else 0.8)
            points = [(c + math.sin(a - 0.24) * inner, 0.08 + math.cos(a - 0.24) * inner), (c + math.sin(a + 0.1) * far, 0.08 + math.cos(a + 0.1) * far), (c + math.sin(a + 0.24) * inner, 0.08 + math.cos(a + 0.24) * inner)]
            plate(m, points, colour, thick).use("glow")
    for s in (-1, 1):
        m.lathe([(0.2, 0), (0.25, 0), (0.25, 0.02), (0.2, 0.02)], 14).tilt(z=-s * 90).at(s * 0.03, 0.08, c).paint("emberWhite").use("glow")
        m.cylinder(0.205, 0.05, 14).tilt(z=-s * 90).at(s * 0.02, 0.08, c).paint("voidBlack")
        # The one bead of the sun that still looks past the edge.
        m.ball(0.045).at(s * 0.06, 0.2, c + 0.17).paint("sparkWhite").use("glow")
    # Two halves of the old stone, which have opened like a book.
    for s in (-1, 1):
        with m.group() as half:
            m.loft([[(x, math.cos(a) * 0.3, math.sin(a) * 0.3) for a in (math.radians(195 + i * 21) for i in range(7))] for x in (-0.02, 0.02)]).paint("ruinStone")
        half.turn(s * 34).at(s * 0.13, 0.08, c - 0.14)
    for z, y, r, colour in ((0.58, 0.19, 0.05, "wetCopper"), (1.44, 0.2, 0.036, "sparkAqua")):
        m.ball(r).at(0, y, z).paint(colour)
    for part in bent(m, [(0.5, 0.06), (0.58, 0.24), (0.7, 0.3)], "emberGold", 0.012, 0.01, 3):
        part.use("glow")
    for z in (0.44, 0.62, 1.3):
        r = 0.064 if z < 1 else 0.046
        length(m, r, r, z - 0.015, z + 0.015, "emberGold", 6).use("glow")
    grip(m, "nightDeep", 0.064)
    ring_on(m, 0.12, "crownGoldLight", 0.082, 0.04)
    reel(m, "crownGold", "voidBlack", 0.105, 0.26, -0.18)


@hat("cuckoohat")
def cuckoo_hat(m, v):
    """A cuckoo clock with a steep roof and two fir cones, and in the open door above the face somebody who is right twice a day."""
    tint(m.box(0.46, 0.34, 0.36).at(0, 0.37, -0.02), "boxWood")
    for s in (-1, 1):
        trim(m.box(0.4, 0.06, 0.48).tilt(z=-s * 42).at(s * 0.14, 0.8, -0.01), "shoreLeafDark")
        m.box(0.03, 0.2, 0.03).at(s * 0.13, 0.2, 0.2).paint("brass")
        m.ball(0.042).at(s * 0.13, 0.14 + s * 0.03, 0.2).paint("boxWoodDark")
        for y in (0.42, 0.56):
            m.box(0.08, 0.05, 0.04).tilt(z=s * 38).at(s * 0.2, y, 0.17).paint("leaves")
    m.loft([[(-0.22, 0.71, z), (0.22, 0.71, z), (0, 0.92, z)] for z in (-0.19, 0.16)]).paint("boxWoodDark")
    with m.group() as clock:
        face(m, 0.14, "crownGold", sides=10)
    clock.at(0, 0.54, 0.175)
    m.box(0.14, 0.13, 0.03).at(0, 0.71, 0.16).paint("inkIndigo")
    m.box(0.02, 0.13, 0.1).turn(-30).at(-0.09, 0.71, 0.2).paint("canvasRed")
    # The cuckoo.
    m.ball(0.055).at(0.01, 0.73, 0.23).paint("fishBlue")
    m.ball(0.043).at(0.01, 0.8, 0.26).paint("fishBlue")
    m.cone(0.018, 0.06, 4).tilt(x=90).at(0.01, 0.84, 0.3).paint("sunGold")


@hat("yearwreath")
def year_wreath(m, v):
    """A wreath with the year in it: a quarter in blossom, one in leaf with cherries, one of maple, and one of snowy twigs."""
    for i in range(20):
        a = math.tau * (i + 0.5) / 20
        quarter = i // 5
        x, z = math.sin(a) * 0.3, math.cos(a) * 0.3 - 0.02
        y = 0.39 + (i % 3) * 0.02
        leaf = m.box(0.13, 0.05, 0.11).tilt(x=24 if i % 2 else -18).turn(math.degrees(a)).at(x, y, z)
        colour = (("stormMossLight", "blossom"), ("leaves", "leavesLight"), ("maple", "mapleGold"), ("birchBark", "sparkWhite"))[quarter][i % 2]
        (tint if quarter == 1 else trim if quarter == 2 else lambda s, c: s.paint(c))(leaf, colour)
        if quarter == 0:
            m.ball(0.05).at(x * 1.05, y + 0.02, z * 1.05).paint("blossomLight" if i % 2 else "sparkWhite")
        elif quarter == 1 and i % 2:
            m.ball(0.036).at(x * 1.12, y - 0.01, z * 1.12).paint("paintRed")
        elif quarter == 3:
            m.box(0.15, 0.04, 0.12).turn(math.degrees(a)).at(x, y + 0.04, z).paint("sparkWhite")
    m.lathe([(0.27, 0), (0.31, 0), (0.31, 0.04), (0.27, 0.04)], 12).at(0, 0.38, -0.02).paint("boxWoodDark")


@back("longcase")
def long_case(m, v):
    """A grandfather clock worn on the back, 1.25 m high, with its pendulum behind glass and a mouse at the foot that has just struck one."""
    tint(m.box(0.34, 0.16, 0.24).at(0, -0.56, -0.31), "boxWoodDark")
    tint(m.box(0.27, 0.62, 0.19).at(0, -0.4, -0.31), "boxWoodDark")
    tint(m.box(0.36, 0.36, 0.24).at(0, 0.22, -0.31), "boxWoodDark")
    for y in (-0.42, 0.2, 0.57):
        trim(m.box(0.4, 0.045, 0.28).at(0, y, -0.31), "crownGoldDark")
    trim(m.loft([[(-0.19, 0.61, z), (0.19, 0.61, z), (0.06, 0.74, z), (-0.06, 0.74, z)] for z in (-0.42, -0.2)]), "crownGoldDark")
    m.ball(0.045).at(0, 0.72, -0.31).paint(GOLD)
    with m.group() as clock:
        face(m, 0.15, "crownGold", sides=12)
    clock.turn(180).at(0, 0.4, -0.435)
    m.box(0.16, 0.48, 0.02).at(0, -0.34, -0.41).paint("inkIndigo")
    m.box(0.02, 0.36, 0.02).tilt(z=10).at(0.03, -0.24, -0.425).paint("brass")
    m.cylinder(0.055, 0.025, 9).tilt(x=90).at(0.03, -0.22, -0.44).paint(GOLD)
    m.box(0.09, 0.06, 0.07).at(-0.12, -0.4, -0.45).paint("furShade")
    for s in (-1, 1):
        m.box(0.03, 0.03, 0.02).at(-0.12 + s * 0.03, -0.34, -0.45).paint("coralPink")
    straps(m)


@piece("sulky-cuckoo")
def sulky_cuckoo(m, v):
    """A cuckoo clock 1.4 m high on two feet, with carved leaves; in the door the cuckoo has turned its back."""
    for s in (-1, 1):
        m.box(0.1, 0.26, 0.3).at(s * 0.24, 0, 0).paint("boxWoodDark")
        m.box(0.03, 0.26, 0.03).at(s * 0.08, 0.06, 0.12).paint("brass")
        m.lathe([(0, 0), (0.045, 0.03), (0.05, 0.08), (0.02, 0.13)], 7).at(s * 0.08, 0.02, 0.12).paint("boxWoodDark")
    m.box(0.68, 0.66, 0.4).at(0, 0.26, 0).paint("boxWood")
    m.box(0.74, 0.06, 0.46).at(0, 0.24, 0).paint("boxWoodDark")
    m.loft([[(-0.34, 0.92, z), (0.34, 0.92, z), (0, 1.27, z)] for z in (-0.2, 0.2)]).paint("boxWood")
    for s in (-1, 1):
        dyed(m.box(0.58, 0.07, 0.56).tilt(z=-s * 44).at(s * 0.21, 1.06, 0), "canvasRed")
        for y, a in ((0.36, 30), (0.56, 48), (0.76, 30)):
            m.box(0.17, 0.09, 0.05).tilt(z=s * a).at(s * 0.27, y, 0.21).paint("leaves" if y != 0.56 else "leavesLight")
    with m.group() as clock:
        face(m, 0.22, "crownGold")
    clock.at(0, 0.56, 0.23)
    m.box(0.2, 0.21, 0.03).at(0, 0.88, 0.2).paint("inkIndigo")
    m.box(0.03, 0.2, 0.17).turn(-24).at(-0.14, 0.88, 0.27).paint("boxWoodLight")
    m.ball(0.07).at(0.01, 0.89, 0.23).paint("fishBlue")
    m.ball(0.052).at(0.01, 0.99, 0.21).paint("fishBlue")
    m.box(0.05, 0.05, 0.13).tilt(x=-30).at(0.01, 0.93, 0.3).paint("inkIndigo")


@piece("year-in-a-pot")
def year_in_a_pot(m, v):
    """A small tree in a pot whose crown is in four quarters: blossom, leaf, maple and snow, and a few maple leaves on the floor."""
    dyed(m.lathe([(0.2, 0), (0.27, 0.3), (0.31, 0.31), (0.31, 0.39), (0.25, 0.39), (0.24, 0.34), (0, 0.34)], 10), "canvasBlue")
    m.cylinder(0.24, 0.03, 10).at(0, 0.34, 0).paint("leafLitterDark")
    m.cylinder(0.05, 0.42, 6, top=0.04).at(0, 0.34, 0).tilt(z=3).paint("boxWoodDark")
    coats = (("blossom", "blossomLight"), ("leaves", "leavesLight"), ("maple", "mapleOrange"), ("snow", "sparkWhite"))
    for i, (low, high) in enumerate(coats):
        a = math.radians(45 + i * 90)
        x, z = math.sin(a), math.cos(a)
        m.box(0.04, 0.24, 0.04).tilt(x=z * 40, z=-x * 40).at(x * 0.05, 0.66, z * 0.05).paint("boxWoodDark")
        m.ball(0.2).at(x * 0.2, 0.74, z * 0.2).paint(low)
        m.ball(0.15).at(x * 0.15, 0.98, z * 0.15).paint(high)
        m.ball(0.09).at(x * 0.34, 0.76, z * 0.34).paint(high)
    for x, z in ((-0.36, -0.2), (-0.3, -0.36), (-0.4, -0.02)):
        m.box(0.08, 0.02, 0.07).turn(x * 200).at(x, 0, z).paint("mapleGold")


@piece("indoor-sundial")
def indoor_sundial(m, v):
    """A sundial on a turned foot, and on an arm over it a small sun of brass with a lamp in it, so that it has something to go by."""
    dyed(m.lathe([(0.3, 0), (0.3, 0.07), (0.2, 0.12), (0.11, 0.2), (0.14, 0.34), (0.09, 0.48), (0.13, 0.62), (0.24, 0.7)], 10), "marbleLight")
    m.cylinder(0.36, 0.06, 14).at(0, 0.7, 0).paint("marble")
    m.cylinder(0.31, 0.02, 14).at(0, 0.755, 0).paint("crownGoldPale")
    for i in range(12):
        a = math.tau * i / 12
        m.box(0.03, 0.02, 0.08 if i % 3 == 0 else 0.05).turn(math.degrees(a)).at(math.sin(a) * 0.25, 0.77, math.cos(a) * 0.25).paint("inkIndigo")
    m.loft([[(x, 0.77, -0.12), (x, 0.77, 0.1), (x, 0.99, -0.12)] for x in (-0.015, 0.015)]).paint("verdigris")
    m.box(0.06, 0.012, 0.2).turn(-38).at(0.07, 0.778, 0.1).paint("wineFadedDark")
    m.cylinder(0.02, 0.7, 6).at(-0.3, 0.72, -0.1).paint("brass")
    m.box(0.22, 0.03, 0.03).at(-0.2, 1.4, -0.1).paint("brass")
    m.ball(0.09).at(-0.08, 1.31, -0.1).paint("lampYellow").use("lamp")
    for i in range(8):
        a = math.tau * i / 8
        m.box(0.03, 0.07, 0.025).tilt(z=-math.degrees(a)).at(-0.08 + math.sin(a) * 0.12, 1.4 + math.cos(a) * 0.12, -0.1).paint("crownGoldLight")
