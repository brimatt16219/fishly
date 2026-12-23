"""
The two people of Quarterholm (task 4.7), made as those in townsfolk.py are,
and what the place gives to keep: a rod and a bobber. The Odd Gate is in
place_quarterholm.py.
"""

import math

from kit import model
from rods import BUTT, TIP, grip, length, reel, ring_on, rod
from townsfolk import FRONT, HEAD, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson


@townsperson("hesper")
def hesper(m, v):
    """Hesper Lammas, gardener: one boot and one bare foot, half a coat, and a rake that never rests."""
    # Dressed for both sides of the line she stands on: summer to her left, winter to her right.
    m.box(0.19, 0.56, 0.19).at(0.13, 0.1, 0).paint("skinTan")
    m.box(0.21, 0.07, 0.3).at(0.13, 0, 0.05).paint("coralOrange")
    m.box(0.2, 0.36, 0.2).at(-0.13, 0.28, 0).paint("clothNavy")
    m.box(0.25, 0.3, 0.25).at(-0.13, 0, 0).paint("clothGreen")
    m.box(0.24, 0.12, 0.34).at(-0.13, 0, 0.06).paint("clothGreen")
    m.box(0.27, 0.07, 0.27).at(-0.13, 0.28, 0).paint("paintWhite")
    m.lathe([(0.36, 0.48), (0.3, HIP + 0.08)], 8).paint("meadowGold")
    body(m, "wheat", width=0.52, depth=0.32, belt="maple")
    m.box(0.27, 0.62, 0.36).at(-0.135, HIP, 0).paint("maple")
    m.box(0.09, 0.66, 0.38).at(-0.02, HIP - 0.02, 0).paint("snow")
    m.box(0.3, 0.12, 0.38).at(-0.13, HIP - 0.04, 0).paint("snow")
    for y in (0.84, 1.02):
        m.box(0.07, 0.07, 0.03).at(-0.12, y, 0.19).paint("brass")
    m.box(0.16, 0.14, 0.04).at(0.14, 0.76, 0.17).paint("springTurf")
    m.box(0.05, 0.2, 0.05).at(0.12, 0.84, 0.18).paint("leaves")
    m.ball(0.06).at(0.12, 1.0, 0.18).paint("blossom")
    arm(m, 1, "wheat", "skinTan", width=0.52, thick=0.15, forward=34, bend=52, upper=0.2, lower=0.36)
    hand = arm(m, -1, "maple", "snow", width=0.52, thick=0.17, forward=30, bend=70, upper=0.28, lower=0.3)
    with hand, m.group() as rake:
        m.cylinder(0.035, 1.75, 5).at(0, -0.85, 0).paint("woodPale")
        m.box(0.62, 0.06, 0.07).at(0, -0.88, 0).paint("plankDark")
        for i in range(6):
            m.box(0.05, 0.16, 0.05).at(-0.27 + i * 0.108, -1.0, 0.02).paint("crateDark")
        for i, x in enumerate((-0.16, 0.05, 0.2)):
            m.box(0.18, 0.05, 0.14).turn(i * 40).at(x, -1.0, 0.09).paint(("maple", "mapleGold", "mapleOrange")[i])
    rake.at(0, -0.32, 0.03).tilt(x=100)


@head_of("hesper")
def hesper_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.1)
    hair_cap(m, "hairGinger", back=0.36)
    for x in (-0.13, 0.13):
        m.box(0.09, 0.05, 0.03).at(x, 0.12, FRONT).paint("blush")
    m.box(0.15, 0.04, 0.03).at(0, 0.09, FRONT).paint("coralRed")
    # A straw hat, with an ear-flap of wool on the winter side.
    m.lathe([(0.44, 0.44), (0.38, 0.5), (0.27, 0.52)], 11).paint("wheat")
    m.lathe([(0.27, 0.5), (0.25, 0.7), (0.15, 0.76)], 9).paint("woodPale")
    m.lathe([(0.28, 0.51), (0.27, 0.59)], 9).paint("springTurf")
    m.box(0.09, 0.34, 0.26).at(-0.26, 0.12, 0).paint("canvasRed")
    m.box(0.1, 0.08, 0.28).at(-0.26, 0.1, 0).paint("snow")
    for a, colour in ((-0.5, "blossom"), (0.1, "sunGold"), (0.7, "maple")):
        m.box(0.12, 0.12, 0.05).turn(math.degrees(a)).at(math.sin(a) * 0.29, 0.51, math.cos(a) * 0.29).paint(colour)


@townsperson("tobit")
def tobit(m, v):
    """Tobit Candlemas, who buys fish: so many coats that his arms stick out, and mittens on a string."""
    legs(m, "clothGrey", "door", leg=0.22)
    m.lathe([(0.5, 0.24), (0.47, 0.5), (0.42, HIP + 0.1)], 9).paint("clothTeal")
    m.lathe([(0.53, 0.2), (0.52, 0.32)], 9).paint("snow")
    body(m, "clothTeal", width=0.7, depth=0.48)
    m.box(0.14, 0.94, 0.5).at(0, 0.32, 0.02).paint("snow")
    for side in (-1, 1):
        for y in (0.72, 0.96):
            m.box(0.12, 0.06, 0.05).at(side * 0.12, y, 0.26).paint("woodPale")
    m.box(0.6, 0.2, 0.52).at(0, HIP + 0.5, 0).paint("canvasRed")
    m.box(0.16, 0.5, 0.07).at(-0.18, HIP + 0.08, 0.27).paint("canvasRed")
    m.box(0.17, 0.08, 0.08).at(-0.18, HIP + 0.06, 0.27).paint("paintWhite")
    arm(m, 1, "clothTeal", "canvasRed", width=0.7, thick=0.23, out=26, forward=14, bend=20, upper=0.3, lower=0.26)
    hand = arm(m, -1, "clothTeal", "canvasRed", width=0.7, thick=0.23, out=14, forward=26, bend=60, upper=0.3, lower=0.26)
    # A steelyard with a fish on it.
    with hand, m.group() as scales:
        m.box(0.04, 0.3, 0.04).at(0, -0.2, 0).paint("iron")
        m.box(0.62, 0.05, 0.05).at(0.08, -0.22, 0).paint("brass")
        m.cylinder(0.07, 0.12, 6).at(0.32, -0.38, 0).paint("iron")
        m.box(0.03, 0.18, 0.03).at(-0.16, -0.38, 0).paint("rope")
        m.ball(0.12).scale(0.6, 1.9, 1).at(-0.16, -0.82, 0).paint("fishSilver")
        m.box(0.05, 0.12, 0.24).at(-0.16, -0.9, 0).paint("fishBlue")
    scales.at(0, -0.28, 0.0).tilt(x=86)


@head_of("tobit")
def tobit_head(m, v):
    skull(m, "skinDark")
    eyes(m, y=0.25, height=0.07)
    m.box(0.14, 0.12, 0.09).at(0, 0.13, FRONT + 0.02).paint("blush")
    # A white beard with ice in it.
    m.box(0.42, 0.2, 0.12).at(0, -0.1, FRONT - 0.03).paint("hairGrey")
    m.box(0.28, 0.12, 0.1).at(0, -0.2, FRONT - 0.03).paint("hairGrey")
    for x in (-0.12, 0.05, 0.14):
        m.pyramid(0.06, 0.13, 0.06).tilt(x=180).at(x, -0.18, FRONT + 0.02).paint("ice")
    # A fur hat, flaps down.
    m.lathe([(0.35, 0.34), (0.36, 0.5)], 9).paint("snowShade")
    m.lathe([(0.3, 0.48), (0.27, 0.66), (0.12, 0.72)], 9).paint("clothTeal")
    for side in (-1, 1):
        m.box(0.11, 0.36, 0.28).at(side * 0.27, 0.06, -0.02).paint("snowShade")
    m.ball(0.09).at(0, 0.68, 0).paint("canvasRed")


@rod("contrary-rod")
def contrary(m, v):
    """One green branch that keeps all four seasons on it at once, and none where it ought to be."""
    parts = (
        (0.12, 0.56, "hairBrown", "springTurfDark"),
        (0.56, 1.0, "springTurfDark", "leaves"),
        (1.0, 1.44, "post", "leafLitterDark"),
        (1.44, TIP, "clothGrey", "birchBark"),
    )
    for i, (z0, z1, one, two) in enumerate(parts):
        r = 0.07 - i * 0.007
        middle = (z0 + z1) / 2
        length(m, r, r - 0.003, z0, middle, one)
        length(m, r - 0.003, r - 0.006, middle, z1, two)
    grip(m, "maple", 0.074)
    ring_on(m, 0.13, "sunGold", 0.09, 0.05)
    ring_on(m, BUTT, "snow", 0.085, 0.08)
    # Blossom by the hand, summer leaves, red leaves, and snow at the tip that does not melt.
    for z, side in ((0.32, 1), (0.42, -1), (0.52, 1)):
        m.box(0.15, 0.13, 0.15).turn(z * 300).at(side * 0.07, 0.03, z).paint("blossom")
        m.box(0.06, 0.06, 0.06).at(side * 0.07, 0.15, z).paint("sunGold")
    for z, side in ((0.68, -1), (0.78, 1), (0.88, -1), (0.96, 1)):
        m.box(0.2, 0.05, 0.13).turn(side * 24).at(side * 0.12, 0.03, z).paint(("leavesLight", "meadow")[int(z * 50) % 2])
    for z, side in ((1.1, 1), (1.2, -1), (1.3, 1), (1.38, -1)):
        m.box(0.17, 0.05, 0.13).turn(side * 30).at(side * 0.1, -0.02, z).paint(("maple", "mapleGold")[int(z * 50) % 2])
    for z in (1.54, 1.68, 1.8):
        m.box(0.1, 0.06, 0.1).at(0, 0.03, z).paint("snow")
    m.pyramid(0.05, 0.14, 0.05).tilt(x=180).at(0, -0.03, 1.72).paint("ice")
    reel(m, "sunGold", "springTurfDark", 0.12)


@model("bobber-shaken-globe", "bobbers", variants=2, sits="water")
def shaken_globe(m, v):
    """A glass ball with a very small Quarterholm in it. A bite shakes it, and then it snows in there."""
    m.lathe([(0.16, -0.12), (0.25, -0.05), (0.24, 0.04)], 10).paint("door")
    m.cylinder(0.25, 0.04, 10).at(0, -0.02, 0).paint("sunGold")
    for x, z, colour in ((0.07, 0.07, "wheat"), (-0.07, 0.07, "mapleOrange"), (-0.07, -0.07, "snow"), (0.07, -0.07, "springTurf")):
        m.box(0.14, 0.04, 0.14).at(x, 0.03, z).paint(colour)
    m.cone(0.07, 0.17, 6).at(-0.08, 0.06, -0.08).paint("pine")
    m.ball(0.07).at(-0.09, 0.09, 0.08).paint("maple")
    m.ball(0.07).at(0.09, 0.1, -0.08).paint("blossom")
    # The glass, as far as it can be drawn: a rim of light and a shine.
    for i in range(12):
        a = i / 12 * math.tau
        if math.sin(a) < -0.7:
            continue
        m.box(0.06, 0.06, 0.04).at(math.cos(a) * 0.23, 0.2 + math.sin(a) * 0.23, 0).paint("ice" if i % 3 else "sparkWhite")
    m.ball(0.045).at(0, 0.44, 0).paint("sunGold")
    if v:
        for i in range(12):
            a, r = i * 2.4, 0.05 + (i % 4) * 0.045
            m.box(0.045, 0.045, 0.045).at(math.cos(a) * r, 0.12 + (i % 5) * 0.06, math.sin(a) * r).paint("sparkWhite").use("flame")
