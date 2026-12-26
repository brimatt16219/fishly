"""
Raftmarket (tasks 4.6 and 5.58): eleven rafts lashed into one, with three stalls, a cat
and more lanterns than it needs. It ties up somewhere else every day, so the
page puts it where the time says it is (apps/client/src/raft). Its middle is
the origin, on the sea's surface, and its stalls face the first camera, which
looks from +x and +z. Where a player may stand, and where everything is that
the page or the room asks after, is in packages/content/src/places/raftmarket.json.
"""

import math

from aquarium import decor
from kit import model
from near_kit import shapes

SHAPE = shapes("raftmarket")
GROUP = "islet-raftmarket"
PLANKS = (("plank", "crate", "plank"), ("woodPale", "crate", "woodPale"), ("plankDark", "barrel", "plank"), ("crate", "plank", "crate"))


def raft(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def _deck(m, x0, z0, x1, z1, y, colours, along="x"):
    """One raft: boards across the top, and the logs or barrels it floats on."""
    wide, deep = x1 - x0, z1 - z0
    x, z = (x0 + x1) / 2, (z0 + z1) / 2
    count = max(2, round((deep if along == "x" else wide) / 0.62))
    for i in range(count):
        t = (i + 0.5) / count
        off = m.between(-0.08, 0.08)
        if along == "x":
            m.box(wide - 0.04, 0.14, deep / count - 0.05).at(x + off, y - 0.14, z0 + deep * t).paint(colours[i % len(colours)])
        else:
            m.box(wide / count - 0.05, 0.14, deep - 0.04).at(x0 + wide * t, y - 0.14, z + off).paint(colours[i % len(colours)])


def _float(m, x0, z0, x1, z1, y, barrels):
    if barrels:
        for x in (x0 + 0.5, (x0 + x1) / 2, x1 - 0.5):
            m.cylinder(0.42, 0.9, 7).tilt(x=90).at(x, y - 0.56, z1 - 0.96).paint("barrel")
            m.cylinder(0.44, 0.08, 7).tilt(x=90).at(x, y - 0.56, z1 - 0.34).paint("iron")
        for z in (z0 + 0.6, (z0 + z1) / 2):
            m.cylinder(0.42, 0.9, 7).tilt(z=90).at(x1 - 0.06, y - 0.56, z).paint("barrel")
    else:
        for i in range(4):
            z = z0 + 0.4 + i * (z1 - z0 - 0.8) / 3
            m.cylinder(0.32, x1 - x0 + 0.5, 6).tilt(z=90).at(x1 + 0.25, y - 0.42, z).paint("trunk" if i % 2 else "post")


def _lashing(m, x, z, y, turn=0):
    """Three turns of rope round the ends of two rafts."""
    with m.group() as whole:
        for i in (-1, 0, 1):
            m.box(0.9, 0.07, 0.09).at(0, 0, i * 0.12).paint("rope" if i else "thatch")
        m.ball(0.1).at(0.1, 0, 0).paint("rope")
    whole.turn(turn).at(x, y, z)


def _string(m, a, b, colours, sag=0.5, lamps=5):
    """A rope between two posts with paper lanterns on it."""
    (x0, y0, z0), (x1, y1, z1) = a, b
    turn = -math.degrees(math.atan2(z1 - z0, x1 - x0))
    spots = []
    steps = lamps + 1
    for i in range(steps + 1):
        t = i / steps
        spots.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - sag * 4 * t * (1 - t), z0 + (z1 - z0) * t))
    h = 0.03
    m.loft([[(x, y - h, z - h), (x, y + h, z - h), (x, y + h, z + h), (x, y - h, z + h)] for x, y, z in spots]).paint("rope")
    for i, (x, y, z) in enumerate(spots[1:-1]):
        m.box(0.2, 0.24, 0.2).turn(turn).at(x, y - 0.3, z).paint(colours[i % len(colours)]).use("lamp")
        m.box(0.12, 0.05, 0.12).turn(turn).at(x, y - 0.06, z).paint("post")


@raft("isle-raftmarket", sits="water")
def isle_raftmarket(m, v):
    deck = SHAPE["deck"]
    # The five great rafts, each made of what was to hand.
    for i, (index, barrels, along) in enumerate(((0, False, "x"), (1, True, "z"), (2, False, "z"), (3, True, "x"), (8, False, "x"), (19, True, "x"), (20, False, "x"))):
        x0, z0, x1, z1, y = deck[index]
        _float(m, x0, z0, x1, z1, y, barrels)
        _deck(m, x0, z0, x1, z1, y, PLANKS[i % 4], along)
    # The raft with the well in it, whose boards run round.
    for index, along in ((4, "x"), (5, "z"), (6, "z"), (7, "x")):
        x0, z0, x1, z1, y = deck[index]
        _deck(m, x0, z0, x1, z1, y, PLANKS[1], along)
    for x, z, wide, deep in ((0.4, 0.14, 2.96, 0.14), (0.4, 3.26, 2.96, 0.14), (-1.06, 1.7, 0.14, 3.0), (1.86, 1.7, 0.14, 3.0)):
        m.box(wide, 0.12, deep).at(x, 0.44, z).paint("canvasBlue")
    for x in (-2.0, 2.8):
        m.cylinder(0.34, 6.4, 6).tilt(x=90).at(x, 0.08, -1.8).paint("post")
    # Gangplanks from one to the next.
    for index in (*range(9, 16), 21, 22):
        x0, z0, x1, z1, y = deck[index]
        across = x1 - x0 > z1 - z0
        for k in range(3):
            t = (k + 0.5) / 3
            if not across:
                m.box(x1 - x0, 0.08, (z1 - z0) / 3 - 0.05).at((x0 + x1) / 2, y - 0.08, z0 + (z1 - z0) * t).paint("plankDark" if k == 1 else "woodPale")
            else:
                m.box((x1 - x0) / 3 - 0.05, 0.08, z1 - z0).at(x0 + (x1 - x0) * t, y - 0.08, (z0 + z1) / 2).paint("plankDark" if k == 1 else "woodPale")
    # The three low stages where boats come alongside, with old tyres of rope hung over them.
    for index in (16, 17, 18):
        x0, z0, x1, z1, y = deck[index]
        _deck(m, x0, z0, x1, z1, y, ("plankDark", "plank"), "x" if index == 18 else "z")
        for t in (0.2, 0.8):
            x, z = (x0 if index == 16 else x1, z0 + (z1 - z0) * t) if index != 18 else (x0 + (x1 - x0) * t, z1)
            m.cylinder(0.11, 1.0, 6).at(x, y - 0.4, z).paint("post")
            m.cylinder(0.15, 0.12, 6).at(x, y + 0.36, z).paint("rope")
            m.cylinder(0.28, 0.18, 8).tilt(x=90 if index == 18 else 0, z=0 if index == 18 else 90).at(
                x + (0 if index == 18 else (-0.02 if index == 16 else 0.2)), y - 0.24, z + (0.02 if index == 18 else 0.3)
            ).paint("rope")
    for x, z, y, turn in ((-3.2, -5.6, 0.6, 0), (-3.2, -2.6, 0.6, 0), (2.2, -5.4, 0.6, 0), (2.2, -2.4, 0.6, 0), (-7.0, -1.4, 0.55, 90), (-3.6, -1.4, 0.55, 90),
                          (-1.6, -2.0, 0.6, 90), (3.2, -1.0, 0.55, 0), (7.0, -1.0, 0.55, 90), (-2.4, 3.0, 0.5, 0), (3.2, 2.9, 0.55, 0),
                          (-6.6, 4.2, 0.5, 0), (-3.8, 4.2, 0.5, 0), (4.6, 4.3, 0.55, 0), (7.4, 4.3, 0.55, 0)):
        _lashing(m, x, z, y, turn)
    # Four poles, and the strings of lanterns between them and the stalls.
    tops = []
    for x, y, z in SHAPE["lamps"]:
        m.cylinder(0.09, 2.9, 6, top=0.06).at(x, 0.45, z).paint("post")
        m.box(0.36, 0.05, 0.36).at(x, 3.0, z).paint("iron")
        m.box(0.28, 0.36, 0.28).at(x, 2.62, z).paint("lantern").use("lamp")
        m.pyramid(0.42, 0.2, 0.42).at(x, 3.04, z).paint("canvasRed")
        tops.append((x, 3.1, z))
    festoon = ("coralRed", "lantern", "poolTurquoise", "coralPink", "sunGold")
    _string(m, tops[0], tops[1], festoon, 0.55, 6)
    _string(m, tops[1], tops[2], festoon[2:] + festoon[:2], 0.4, 3)
    _string(m, tops[0], tops[3], festoon[1:] + festoon[:1], 0.45, 4)
    _string(m, tops[1], tops[3], festoon[3:] + festoon[:3], 0.5, 5)
    # A tea table with two stools, on the front raft.
    x, z = -6.4, 2.6
    m.cylinder(0.4, 0.42, 8).at(x, 0.5, z).paint("barrel")
    m.cylinder(0.5, 0.07, 10).at(x, 0.92, z).paint("woodPale")
    m.lathe([(0.1, 0), (0.15, 0.07), (0.12, 0.17), (0.04, 0.22)], 8).at(x - 0.1, 0.99, z).paint("canvasBlue")
    for dx in (0.2, 0.05):
        m.cylinder(0.05, 0.08, 6).at(x + dx, 0.99, z + 0.24 - dx).paint("paintWhite")
    for dx, dz, colour in ((0.85, 0.15, "canvasRed"), (-0.3, -0.85, "clothMustard")):
        m.cylinder(0.22, 0.34, 7).at(x + dx, 0.5, z + dz).paint("trunk")
        m.cylinder(0.26, 0.09, 8).at(x + dx, 0.84, z + dz).paint(colour)
    # Washing on a line at the back, crates and nets and one very small garden.
    m.box(0.8, 0.46, 0.6).at(-7.5, 0.56, -2.3).turn(12).paint("crate")
    m.box(0.86, 0.06, 0.66).at(-7.5, 1.0, -2.3).turn(12).paint("crateDark")
    m.box(1.0, 0.32, 0.45).at(7.35, 0.56, 0.1).paint("plankDark")
    for i in range(4):
        m.ball(0.17, 1).at(7.0 + i * 0.24, 0.84, 0.1).paint(("leaves", "palmLeaf", "leavesLight", "leaves")[i]).use("leaves")
        m.ball(0.07).at(7.0 + i * 0.24, 1.06, 0.14).paint(("coralRed", "coralYellow", "blossom", "coralRed")[i])
    m.cylinder(0.3, 0.14, 8).at(3.9, 0.56, 3.1).paint("rope")
    m.cylinder(0.2, 0.12, 8).at(3.9, 0.7, 3.1).paint("thatch")
    # Weed under the edges, where fish wait for crumbs.
    for i in range(18):
        a = i / 18 * math.tau
        x, z = 8.0 * math.cos(a), -0.8 + 5.8 * math.sin(a)
        m.box(0.3, 0.7, 0.12).turn(m.between(0, 180)).at(x, -0.75, z).paint(m.pick(("fenMoss", "leaves", "grassDark")))


def _stall(m, colours):
    """The bones of a stall, 3.7 m wide: posts, a counter, and an awning that comes down towards +z."""
    for x in (-1.75, 1.75):
        m.box(0.12, 2.42, 0.12).at(x, 0, -0.65).paint("post")
        m.box(0.12, 2.04, 0.12).at(x, 0, 0.75).paint("post")
    m.box(3.5, 0.8, 0.6).at(0, 0, 0.42).paint("plank")
    m.box(3.7, 0.09, 0.8).at(0, 0.8, 0.45).paint("woodPale")
    m.box(3.5, 1.7, 0.08).at(0, 0.3, -0.7).paint("plankDark")
    for i in range(6):
        x = -1.95 + (i + 0.5) * 0.65
        a, b = x - 0.325, x + 0.325
        m.loft([[(a, 2.55, -0.85), (b, 2.55, -0.85), (b, 2.02, 1.1), (a, 2.02, 1.1)], [(a, 2.63, -0.85), (b, 2.63, -0.85), (b, 2.1, 1.1), (a, 2.1, 1.1)]]).paint(colours[i % 2])
        m.box(0.58, 0.2, 0.05).at(x, 1.86, 1.1).paint(colours[i % 2])


@raft("isle-raft-stall", variants=3)
def raft_stall(m, v):
    if v == 0:
        # Bait: jars in rows, and what is in them glows a little.
        _stall(m, ("canvasBlue", "canvas"))
        jars = ("reedGlow", "coralPink", "poolMint", "sunGold", "poolTurquoise", "coralOrange")
        for row, (y, z, count) in enumerate(((0.89, 0.32, 6), (1.2, -0.5, 6))):
            for i in range(count):
                x = -1.4 + i * 0.56
                m.cylinder(0.15, 0.26, 7).at(x, y, z).paint(jars[(i + row * 2) % 6]).use("window" if (i + row) % 2 else "solid")
                m.cylinder(0.12, 0.05, 7).at(x, y + 0.26, z).paint("crate")
        m.box(3.3, 0.06, 0.34).at(0, 1.13, -0.5).paint("woodPale")
        m.box(0.5, 0.3, 0.36).at(1.2, 0.89, 0.62).paint("barrel")
        for i in range(5):
            m.box(0.05, 0.05, 0.2).turn(i * 40).at(1.05 + i * 0.07, 1.17, 0.62).paint("coralPink")
    elif v == 1:
        # Bobbers: hung on strings like fruit.
        _stall(m, ("coralRed", "canvas"))
        fruit = ("coralRed", "canvasBlue", "sunGold", "paintWhite", "poolTurquoise", "coralMagenta", "clothGreen", "coralOrange")
        for i in range(8):
            x = -1.5 + i * 0.43
            drop = 0.3 + 0.2 * (i % 3)
            m.box(0.03, drop, 0.03).at(x, 2.0 - drop, 0.5).paint("rope")
            m.ball(0.13).at(x, 2.0 - drop - 0.24, 0.5).paint(fruit[i])
            m.box(0.14, 0.05, 0.14).at(x, 2.0 - drop - 0.14, 0.5).paint("paintWhite" if i != 3 else "coralRed")
        for i in range(6):
            m.box(0.42, 0.1, 0.36).at(-1.35 + i * 0.54, 0.89, 0.5).paint("crateDark")
            for k in (-0.1, 0.1):
                m.box(0.13, 0.12, 0.13).at(-1.35 + i * 0.54 + k, 0.97, 0.5 + k * 0.5).turn(30 * i).paint(fruit[(i * 2 + (k > 0)) % 8])
    else:
        # Things for tanks: a sunken pot, a small wreck, a bowl with a castle in it, knots on hooks.
        _stall(m, ("clothMustard", "clothGreen"))
        m.lathe([(0.12, 0), (0.24, 0.16), (0.2, 0.34), (0.1, 0.4), (0.14, 0.48)], 9).at(-1.3, 0.89, 0.45).paint("kilnBrick")
        m.ball(0.3, 1).at(-0.45, 0.89, 0.45).paint("poolTurquoise").use("window")
        m.box(0.2, 0.26, 0.16).at(-0.45, 1.0, 0.5).paint("ivoryLight")
        m.lathe([(0.2, 0), (0.24, 0.05)], 9).at(-0.45, 0.88, 0.45).paint("brass")
        with m.group() as ship:
            m.loft([[(-0.36, 0.16, -0.1), (0.36, 0.16, -0.1), (0.36, 0.16, 0.1), (-0.36, 0.16, 0.1)], [(-0.26, 0, 0)] * 4]).paint("plankDark")
            m.box(0.03, 0.4, 0.03).at(0, 0.14, 0).paint("post")
            m.box(0.03, 0.2, 0.26).at(0.02, 0.28, 0.06).paint("canvas")
        ship.tilt(z=12).at(0.5, 0.9, 0.45)
        m.cylinder(0.26, 0.09, 9).at(1.3, 0.89, 0.45).paint("rope")
        m.cylinder(0.16, 0.09, 9).at(1.3, 0.98, 0.45).paint("thatch")
        for i in range(5):
            x = -1.4 + i * 0.7
            m.box(0.05, 0.34, 0.05).at(x, 1.5, -0.6).paint("rope")
            m.ball(0.13, 1).at(x, 1.34, -0.6).paint(("rope", "canvasRed", "canvasBlue", "rope", "coralYellow")[i])
            for side in (-1, 1):
                m.box(0.05, 0.22, 0.05).tilt(z=side * 24).at(x + side * 0.05, 1.18, -0.6).paint("rope")


@raft("isle-own-stall", variants=4)
def own_stall(m, v):
    """A small stall that any player may have: a counter 2.2 m wide under a low awning, with nothing on it."""
    colours = (("poolTurquoise", "canvas"), ("coralPink", "canvas"), ("canvasBlue", "clothMustard"), ("clothGreen", "canvas"))[v]
    for x in (-1.08, 1.08):
        m.box(0.1, 2.3, 0.1).at(x, 0, -0.45).paint("post")
        m.box(0.1, 1.98, 0.1).at(x, 0, 0.72).paint("post")
    m.box(2.1, 0.78, 0.5).at(0, 0, 0.4).paint("crate")
    for x in (-0.7, 0, 0.7):
        m.box(0.08, 0.7, 0.04).at(x, 0.04, 0.66).paint("crateDark")
    m.box(2.36, 0.08, 0.74).at(0, 0.78, 0.42).paint("woodPale")
    m.box(2.1, 0.5, 0.06).at(0, 0.5, -0.5).paint("plankDark")
    for i in range(4):
        x = -1.24 + (i + 0.5) * 0.62
        a, b = x - 0.31, x + 0.31
        m.loft([[(a, 2.36, -0.66), (b, 2.36, -0.66), (b, 1.96, 0.96), (a, 1.96, 0.96)], [(a, 2.43, -0.66), (b, 2.43, -0.66), (b, 2.03, 0.96), (a, 2.03, 0.96)]]).paint(colours[i % 2])
        m.box(0.54, 0.16, 0.05).at(x, 1.83, 0.96).paint(colours[i % 2])
    # A slate for the name, and a bowl for the coins of whoever finds the owner away.
    m.box(0.62, 0.3, 0.05).at(0, 0.3, 0.69).paint("clothNavy")
    m.box(0.4, 0.03, 0.02).at(0, 0.46, 0.72).paint("porcelain")
    m.box(0.28, 0.03, 0.02).at(0, 0.38, 0.72).paint("porcelain")
    m.lathe([(0.07, 0), (0.13, 0.07), (0.11, 0.09)], 8).at(1.0, 0.86, 0.6).paint("brass")
    m.ball(0.07).at(1.0, 0.88, 0.6).paint("sunGold")


@raft("raft-lot", variants=2)
def raft_lot(m, v):
    """What a pile looks like on a player's stall: a tin of bait, or a sack of parts."""
    if v == 0:
        m.cylinder(0.17, 0.2, 8).paint("canvasBlue")
        m.cylinder(0.18, 0.04, 8).at(0, 0.18, 0).paint("iron")
        for i, colour in enumerate(("coralPink", "coralOrange", "coralPink")):
            m.box(0.05, 0.06, 0.16).turn(i * 55).at(-0.05 + i * 0.05, 0.21, 0).paint(colour)
    else:
        m.lathe([(0.14, 0), (0.2, 0.08), (0.16, 0.22), (0.07, 0.29), (0.12, 0.37)], 8).paint("thatch")
        m.cylinder(0.08, 0.04, 8).at(0, 0.27, 0).paint("canvasRed")
        m.box(0.09, 0.09, 0.09).turn(30).at(0.22, 0, 0.1).paint("iron")


@raft("raft-cat", variants=3, sits="water")
def raft_cat(m, v):
    """The cat, on its barrel. Asleep, awake, or stretching to see what you have there."""
    m.cylinder(0.32, 0.5, 8, top=0.3).at(0, -0.5, 0).paint("barrel")
    m.cylinder(0.35, 0.07, 8).at(0, -0.36, 0).paint("iron")
    m.cylinder(0.31, 0.04, 8).at(0, 0.0, 0).paint("woodPale")
    fur, pale, dark = "coralOrange", "ivoryLight", "roofDark"
    if v == 0:
        m.lathe([(0.24, 0.03), (0.3, 0.12), (0.24, 0.24), (0.08, 0.3)], 9).scale(1.1, 1, 0.9).at(0, 0, 0).paint(fur)
        for z in (-0.12, 0.02):
            m.box(0.42, 0.05, 0.07).at(0, 0.24, z).paint(dark)
        head = (0.2, 0.08, 0.17)
    else:
        m.lathe([(0.17, 0.03), (0.2, 0.16), (0.13, 0.4 if v == 1 else 0.48)], 8).at(0, 0, 0).paint(fur)
        m.box(0.14, 0.24, 0.06).at(0.02, 0.1, 0.16).paint(pale)
        for y in (0.14, 0.26):
            m.box(0.36, 0.05, 0.22).at(0, y, -0.08).paint(dark)
        for x in (-0.07, 0.09):
            m.box(0.08, 0.2, 0.09).at(x, 0.03, 0.17).paint(pale)
        head = (0.02, 0.38 if v == 1 else 0.48, 0.1)
    x, y, z = head
    m.box(0.26, 0.21, 0.2).at(x, y, z).paint(fur)
    m.box(0.13, 0.09, 0.05).at(x, y + 0.01, z + 0.11).paint(pale)
    m.box(0.04, 0.04, 0.03).at(x, y + 0.08, z + 0.14).paint("coralPink")
    for side in (-1, 1):
        m.pyramid(0.09, 0.12, 0.07).at(x + side * 0.09, y + 0.2, z).paint(dark)
        if v == 0:
            m.box(0.07, 0.02, 0.02).at(x + side * 0.07, y + 0.12, z + 0.11).paint("eye")
        else:
            m.box(0.05, 0.07, 0.02).at(x + side * 0.07, y + 0.1, z + 0.1).paint("reedGlow")
            m.box(0.02, 0.06, 0.02).at(x + side * 0.07, y + 0.105, z + 0.11).paint("eye")
    # The tail, round the edge of the barrel, or up.
    if v == 0:
        for i in range(5):
            a = math.radians(200 - i * 34)
            m.box(0.1, 0.08, 0.12).turn(-math.degrees(a)).at(0.29 * math.cos(a), 0.04, 0.29 * math.sin(a)).paint(dark if i % 2 else fur)
    else:
        for i in range(4):
            m.box(0.07, 0.15, 0.07).tilt(z=(-1) ** i * 10).at(-0.16 - 0.03 * i, 0.06 + i * 0.13, -0.12).paint(dark if i % 2 else fur)


@raft("raft-bell")
def raft_bell(m, v):
    """The landing bell of the rafts, on a post with a board that says where next."""
    m.cylinder(0.09, 2.0, 6).paint("post")
    m.box(0.62, 0.09, 0.09).at(0.2, 1.86, 0).paint("post")
    m.lathe([(0.21, 0), (0.18, 0.08), (0.12, 0.26), (0.04, 0.32)], 8).at(0.4, 1.5, 0).paint("brass")
    m.box(0.03, 0.42, 0.03).at(0.4, 1.12, 0).paint("canvasRed")
    m.box(0.62, 0.42, 0.06).at(-0.02, 0.86, 0.09).turn(6).paint("clothNavy")
    for y in (0.96, 1.08, 1.18):
        m.box(0.4, 0.035, 0.02).at(-0.02, y, 0.13).turn(6).paint("porcelain")


# --- What the stalls give --------------------------------------------------------------------------


@model("bobber-stowaway", "bobbers", variants=2, sits="water")
def stowaway(m, v):
    """A cat on a barrel lid. It opens one eye at a bite, and then the other."""
    m.cylinder(0.27, 0.09, 10).at(0, -0.05, 0).paint("woodPale")
    m.cylinder(0.28, 0.04, 10).at(0, -0.03, 0).paint("iron")
    m.ball(0.13, 1).scale(1.25, 0.8, 1).at(-0.03, 0.03, -0.03).paint("coralOrange")
    m.box(0.07, 0.05, 0.2).at(-0.04, 0.2, -0.03).paint("roofDark")
    high = 0.05 if v == 0 else 0.17
    m.box(0.15, 0.13, 0.13).at(0.1, high, 0.08).paint("coralOrange")
    for side in (-1, 1):
        m.pyramid(0.06, 0.08, 0.05).at(0.1 + side * 0.05, high + 0.12, 0.08).paint("roofDark")
        m.box(0.03, 0.015 if v == 0 else 0.045, 0.02).at(0.1 + side * 0.04, high + 0.07, 0.15).paint("eye" if v == 0 else "reedGlow")
    m.box(0.06, 0.04, 0.02).at(0.1, high + 0.02, 0.15).paint("ivoryLight")
    m.box(0.05, 0.05, 0.2).turn(50).at(-0.2, 0.04, 0.06).paint("roofDark")


@model("bobber-small-business", "bobbers", variants=2, sits="water")
def small_business(m, v):
    """A stall for somebody four centimetres high. It has just shut, as soon as there is a customer."""
    m.box(0.44, 0.07, 0.34).at(0, -0.04, 0).paint("plank")
    for z in (-0.1, 0.1):
        m.cylinder(0.06, 0.48, 6).tilt(z=90).at(0.24, -0.1, z).paint("post")
    m.box(0.36, 0.13, 0.12).at(0, 0.03, 0.06).paint("crate")
    for x in (-0.18, 0.18):
        m.box(0.03, 0.34, 0.03).at(x, 0.03, -0.1).paint("post")
    if v == 0:
        for i in range(4):
            x = -0.165 + i * 0.11
            m.loft([[(x - 0.055, 0.4, -0.15), (x + 0.055, 0.4, -0.15), (x + 0.055, 0.3, 0.17), (x - 0.055, 0.3, 0.17)], [(x - 0.055, 0.43, -0.15), (x + 0.055, 0.43, -0.15), (x + 0.055, 0.33, 0.17), (x - 0.055, 0.33, 0.17)]]).paint("canvasRed" if i % 2 else "canvas")
        for i, colour in enumerate(("coralYellow", "coralRed", "poolTurquoise")):
            m.box(0.06, 0.06, 0.06).at(-0.11 + i * 0.11, 0.16, 0.06).paint(colour)
    else:
        m.box(0.42, 0.24, 0.04).at(0, 0.16, 0.13).paint("canvasRed")
        m.box(0.42, 0.05, 0.05).at(0, 0.2, 0.135).paint("canvas")
        m.box(0.16, 0.1, 0.02).at(0, 0.27, 0.16).paint("woodPale")


@model("bobber-mended-teapot", "bobbers", variants=2, sits="water")
def mended_teapot(m, v):
    """A blue teapot, broken once and joined with gold. It steams when it is ready, which is at a bite."""
    m.lathe([(0.08, -0.12), (0.2, -0.02), (0.22, 0.1), (0.14, 0.22), (0.1, 0.24)], 9).paint("porcelain")
    m.lathe([(0.215, 0.02), (0.222, 0.1)], 9).paint("canvasBlue")
    m.lathe([(0.11, 0.24), (0.07, 0.3), (0.02, 0.31)], 8).paint("canvasBlue")
    m.ball(0.035).at(0, 0.3, 0).paint("sunGold")
    m.loft([[(0.17, 0.0, -0.04), (0.17, 0.0, 0.04), (0.17, 0.1, 0.04), (0.17, 0.1, -0.04)], [(0.33, 0.16, -0.025), (0.33, 0.16, 0.025), (0.35, 0.21, 0.025), (0.35, 0.21, -0.025)]]).paint("porcelain")
    for y, x in ((0.17, -0.24), (0.09, -0.3), (0.01, -0.24)):
        m.box(0.09, 0.06, 0.05).at(x, y, 0).paint("canvasBlue")
    # The mend.
    m.box(0.025, 0.2, 0.02).tilt(z=20).at(0.05, 0.0, 0.2).paint("sunGold")
    m.box(0.02, 0.12, 0.02).tilt(z=-40).at(0.03, 0.1, 0.19).paint("sunGold")
    if v == 1:
        for x, y, r in ((0.38, 0.24, 0.035), (0.42, 0.32, 0.045), (0.37, 0.41, 0.05)):
            m.ball(r).at(x, y, 0).paint("fishSilver")


@decor("festoon")
def festoon(m, v):
    """Two bent poles and a string of paper lanterns, as over the rafts at dusk."""
    for x in (-0.62, 0.62):
        m.cylinder(0.05, 1.15, 6, top=0.035).at(x, 0, 0).paint("post")
        m.rock(0.16).at(x, 0, 0.02).paint("rockDark")
    spots = [(-0.62 + 1.24 * t / 6, 1.12 - 0.34 * 4 * (t / 6) * (1 - t / 6)) for t in range(7)]
    m.loft([[(x, y - 0.02, -0.02), (x, y + 0.02, -0.02), (x, y + 0.02, 0.02), (x, y - 0.02, 0.02)] for x, y in spots]).paint("rope")
    for i, (x, y) in enumerate(spots[1:-1]):
        m.box(0.15, 0.18, 0.15).at(x, y - 0.21, 0).paint(("coralRed", "lantern", "poolTurquoise", "sunGold", "coralPink")[i]).use("flame")
        m.box(0.09, 0.04, 0.09).at(x, y - 0.04, 0).paint("post")


@decor("grand-knot")
def grand_knot(m, v):
    """One knot, in rope as thick as an arm, tied for no reason but that it could be."""
    m.cylinder(0.34, 0.09, 9).paint("trunk")
    m.cylinder(0.05, 0.3, 6).at(0, 0.08, 0).paint("post")

    def along(points, colour):
        r = 0.085
        for (x0, y0, z0), (x1, y1, z1) in zip(points, points[1:]):
            long = math.sqrt((x1 - x0) ** 2 + (y1 - y0) ** 2 + (z1 - z0) ** 2)
            with m.group() as length:
                m.cylinder(r, long + 0.05, 6).paint(colour)
            flat = math.hypot(x1 - x0, z1 - z0)
            length.tilt(x=math.degrees(math.atan2(flat, y1 - y0))).turn(math.degrees(math.atan2(x1 - x0, z1 - z0))).at(x0, y0, z0)

    # Three leaves, each going over the last and under the next.
    points = []
    for k in range(25):
        t = k / 24 * math.tau
        r = 0.3 + 0.17 * math.cos(3 * t)
        points.append((r * math.sin(2 * t), 0.72 + r * math.cos(2 * t), 0.1 * math.sin(3 * t)))
    for k in range(0, 24, 4):
        along(points[k : k + 5], "rope" if (k // 4) % 2 else "canvasRed")


@decor("tiny-stall")
def tiny_stall(m, v):
    """A stall for fish to look at, with nothing on it that they can afford."""
    m.box(0.9, 0.34, 0.24).at(0, 0, 0.14).paint("plank")
    m.box(1.0, 0.05, 0.34).at(0, 0.34, 0.14).paint("woodPale")
    for x in (-0.44, 0.44):
        m.box(0.06, 0.9, 0.06).at(x, 0, -0.18).paint("post")
        m.box(0.06, 0.74, 0.06).at(x, 0, 0.28).paint("post")
    for i in range(6):
        x = -0.5 + (i + 0.5) / 6
        a, b = x - 1 / 12, x + 1 / 12
        m.loft([[(a, 0.94, -0.26), (b, 0.94, -0.26), (b, 0.72, 0.4), (a, 0.72, 0.4)], [(a, 0.98, -0.26), (b, 0.98, -0.26), (b, 0.76, 0.4), (a, 0.76, 0.4)]]).paint("canvasBlue" if i % 2 else "canvas")
    for i, colour in enumerate(("coralRed", "sunGold", "coralPink", "poolMint")):
        m.ball(0.07).at(-0.3 + i * 0.2, 0.38, 0.14).paint(colour)
    m.box(0.1, 0.13, 0.1).at(0.44, 0.58, 0.34).paint("lantern").use("flame")
