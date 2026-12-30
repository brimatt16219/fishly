"""
What Burnishaw gives (task 5.138): its four rods, a cap of a stop that is on no map, what Araminta
Spindle has on her counter for a wardrobe, and two things for a house that likes a little steam.
"""

import math

from character import back, hat, straps
from furniture import dyed, piece
from kit import model
from rods import TIP, around, bent, grip, length, plate, reel, ring_on, rod, stick
from townsfolk import FRONT
from wear_more import tint, trim

GOLD = "crownGoldLight"


def cogwheel(m, z, y, radius, colour, teeth=8, thick=0.09, x=0.0):
    """A cogwheel seen from the side: its rim with teeth, and a dark eye."""
    outline = []
    for i in range(teeth):
        a = math.tau * i / teeth
        for off, r in ((-0.3, 0.76), (-0.18, 1.0), (0.18, 1.0), (0.3, 0.76)):
            b = a + off * math.tau / teeth
            outline.append((z + math.cos(b) * radius * r, y + math.sin(b) * radius * r))
    plate(m, outline, colour, thick, x)
    plate(m, around(z, y, radius * 0.3, 6), "iron", thick + 0.03, x)


@rod("on-the-dot-rod")
def on_the_dot_rod(m, v):
    """
    A clock on a stick: a white face as large as a plate under a brass rim with twelve studs, one
    red hand, and a pendulum that hangs from the grip.
    """
    for i, (a, b, r) in enumerate(((0.12, 0.6, 0.055), (0.6, 1.2, 0.045), (1.2, TIP, 0.034))):
        length(m, r, r * 0.86, a, b, ("boxWoodDark", "boxWood")[i % 2], 6)
        ring_on(m, b if b < TIP else TIP - 0.06, GOLD, r + 0.02, 0.045)
    # The clock.
    z, y = 0.98, 0.02
    plate(m, around(z, y, 0.33, 12), "crownGold", 0.15)
    plate(m, around(z, y, 0.26, 12), "pillowWhite", 0.18)
    for i in range(8):
        a = math.tau * i / 8
        m.box(0.2, 0.05, 0.05 if i % 2 else 0.075).at(0, y + math.sin(a) * 0.215 - 0.025, z + math.cos(a) * 0.215).paint("iron" if i % 2 else "feltRed")
    plate(m, [(z - 0.06, y - 0.05), (z + 0.2, y + 0.11), (z + 0.15, y + 0.15), (z - 0.05, y + 0.03)], "feltRed", 0.22)
    plate(m, around(z, y, 0.05, 6), GOLD, 0.25)
    # The crown on top of it, as of a watch, and the bow round that.
    m.box(0.08, 0.06, 0.1).at(0, y + 0.32, z).paint(GOLD)
    bent(m, [(z - 0.08, y + 0.36), (z, y + 0.45), (z + 0.08, y + 0.36)], "crownGold", 0.022, None, 4)
    # The pendulum.
    stick(m, (0.5, -0.05), (0.56, -0.34), "crownGold", 0.016)
    plate(m, around(0.57, -0.4, 0.09, 8), GOLD, 0.06)
    # The second half of a ring at the tip, which closes.
    for s in (-1, 1):
        bent(m, [(1.62, s * 0.03), (1.68, s * 0.12), (1.8, s * 0.1)], GOLD, 0.024, 0.014)
    m.ball(0.045).at(0, -0.045, 1.8).paint("sparkWhite").use("glow")
    grip(m, "feltRed", 0.066)
    ring_on(m, 0.1, GOLD, 0.08, 0.04)
    reel(m, "crownGold", "pillowWhite", 0.11, 0.26, -0.16)


@rod("some-assembly-rod")
def some_assembly_rod(m, v):
    """
    Four pieces that nearly fit: each of its own metal and a little out of line with the last, with
    bolts and springs between them, a spanner for a crank, and a hammer head where others have a ring.
    """
    parts = ((0.12, 0.5, 0.0, 0.074, "boxWood"), (0.62, 0.98, 0.05, 0.066, "wetCopper"), (1.1, 1.42, -0.03, 0.054, "fishSilver"), (1.52, TIP, 0.01, 0.034, "crownGold"))
    for i, (a, b, y, r, colour) in enumerate(parts):
        length(m, r, r * 0.92, a, b, colour, 6, 0, y, 0, y)
        for z in (a + 0.02, b - 0.02)[: 1 if i == 3 else 2]:
            plate(m, [(z - 0.03, y - r - 0.035), (z + 0.03, y - r - 0.035), (z + 0.03, y + r + 0.035), (z - 0.03, y + r + 0.035)], GOLD, r * 2.5)
        if i == 3:
            break
        # A spring, from this piece to the next.
        z1, y1 = parts[i + 1][0], parts[i + 1][2]
        points = [(b + (z1 - b) * t / 4, y + (y1 - y) * t / 4 + (0.06 if t % 2 else -0.06)) for t in range(5)]
        bent(m, points, "iron", 0.02, None, 3)
    # What is left over, on strings, since there always is something.
    for z, drop, colour in ((0.78, 0.26, "crownGold"),):
        stick(m, (z, 0.0), (z, -drop), "rope", 0.012, None, 3)
        cogwheel(m, z, -drop - 0.09, 0.14, colour, 6, 0.07)
    # The hammer over the third piece.
    stick(m, (1.24, 0.0), (1.24, 0.24), "boxWoodDark", 0.032)
    plate(m, [(1.08, 0.22), (1.42, 0.22), (1.42, 0.38), (1.36, 0.42), (1.12, 0.42), (1.08, 0.38)], "iron", 0.17)
    for z in (1.09, 1.41):
        m.box(0.2, 0.18, 0.04).at(0, 0.21, z).paint(GOLD)
    # A spanner tucked under the grip.
    stick(m, (0.06, -0.13), (0.44, -0.25), "fishSilver", 0.03)
    plate(m, [(0.4, -0.18), (0.54, -0.17), (0.48, -0.23), (0.5, -0.28), (0.56, -0.31), (0.44, -0.33)], "fishSilver", 0.07)
    grip(m, "bootLeather", 0.076)
    reel(m, "wetCopper", GOLD, 0.115, 0.27, -0.17)


@rod("head-of-steam-rod")
def head_of_steam_rod(m, v):
    """
    A small engine in the hand: a copper boiler with brass bands and a row of rivets, a round window
    with the fire in it, a gauge, a tall funnel that steams, pipes as far as the tip, and a whistle.
    """
    length(m, 0.052, 0.045, 0.12, 0.42, "boxWoodDark", 7)
    # The boiler.
    length(m, 0.09, 0.165, 0.42, 0.52, "wetCopperDark", 7)
    length(m, 0.165, 0.165, 0.52, 1.14, "wetCopper", 7)
    length(m, 0.165, 0.06, 1.14, 1.26, "crownGold", 7)
    for z in (0.53, 1.13):
        ring_on(m, z, GOLD, 0.185, 0.05, 7)
    # The fire, behind a round window on both sides.
    plate(m, around(0.68, 0.03, 0.105, 7), "crownGold", 0.36)
    plate(m, around(0.68, 0.03, 0.07, 5), "emberGold", 0.39).use("lamp")
    # The gauge.
    plate(m, around(0.98, 0.03, 0.095, 7), "crownGold", 0.36)
    plate(m, around(0.98, 0.03, 0.068, 6), "pillowWhite", 0.39)
    plate(m, [(0.95, 0.0), (1.04, 0.06), (1.0, 0.09)], "feltRed", 0.41)
    # The funnel, with a crown to it, and the steam that hangs over it.
    stick(m, (1.02, 0.12), (1.02, 0.28), "iron", 0.058, 0.058, 5)
    plate(m, [(0.93, 0.26), (1.11, 0.26), (1.15, 0.34), (0.89, 0.34)], GOLD, 0.19)
    for z, y, wide in ((0.99, 0.35, 0.08), (0.86, 0.36, 0.1), (0.73, 0.4, 0.07)):
        m.box(wide, wide, wide).at(0, y, z).paint("sparkWhite").use("glow")
    # The dome and the safety valve.
    plate(m, [(0.6, 0.15), (0.78, 0.15), (0.75, 0.24), (0.69, 0.28), (0.63, 0.24)], "crownGold", 0.15)
    # Two pipes out of it that meet at the tip, with a ring here and there.
    length(m, 0.04, 0.028, 1.24, TIP, "crownGold", 5)
    bent(m, [(0.9, -0.15), (1.0, -0.27), (1.4, -0.25), (1.62, -0.05)], "wetCopper", 0.036, 0.024, 4)
    for z, r in ((1.36, 0.055), (1.7, 0.045)):
        ring_on(m, z, GOLD, r, 0.045, 5)
    # The whistle, over the pipe.
    stick(m, (1.48, 0.03), (1.48, 0.13), "crownGold", 0.02, None, 3)
    stick(m, (1.48, 0.15), (1.48, 0.34), GOLD, 0.055, 0.055, 5).use("glow")
    grip(m, "bootLeatherDark", 0.072)
    ring_on(m, 0.1, GOLD, 0.086, 0.04, 6)
    # A wheel with spokes for a reel.
    reel(m, "wetCopperDark", GOLD, 0.125, 0.28, -0.17)


@rod("return-to-sender-rod")
def return_to_sender_rod(m, v):
    """
    A bat for wasps with manners: a mint-green handle, a round wire face in a brass frame that says
    no thank you, a red seal in the middle of it, and three parcels on the way back.
    """
    length(m, 0.056, 0.044, 0.12, 0.72, "steamGreen", 7)
    for z in (0.3, 0.5):
        ring_on(m, z, "pillowWhite", 0.064, 0.05, 7)
    # The face: a frame, and wires across it.
    z, y, r = 1.12, 0.0, 0.33
    ring = around(z, y, r, 10)
    for (z0, y0), (z1, y1) in zip(ring, ring[1:] + ring[:1]):
        stick(m, (z0, y0), (z1, y1), "crownGold", 0.036, None, 4)
    for k in (-0.17, 0.0, 0.17):
        half = math.sqrt(r * r - k * k)
        stick(m, (z - half, y + k), (z + half, y + k), "sparkWhite", 0.012, None, 3).use("glow")
        stick(m, (z + k, y - half), (z + k, y + half), "sparkWhite", 0.012, None, 3).use("glow")
    plate(m, around(z, y, 0.11, 8), "feltRed", 0.09)
    plate(m, around(z, y, 0.055, 5), "blossomLight", 0.12)
    for s in (-1, 1):
        stick(m, (0.7, 0.0), (0.86, s * 0.2), "crownGold", 0.03)
    length(m, 0.034, 0.024, 1.44, TIP, "steamGreen", 6)
    ring_on(m, 1.5, GOLD, 0.05, 0.045)
    # Three that go home: two under it, and one over.
    for z0, y0, wide, lean, colour in ((0.62, 0.3, 0.17, 18, "boxWood"), (0.44, -0.42, 0.14, -14, "pillowWhite"), (1.6, -0.24, 0.13, 24, "boxWoodLight")):
        m.box(0.13, wide * 0.7, wide).tilt(x=lean).at(0, y0 - wide * 0.35, z0).paint(colour)
        m.box(0.14, wide * 0.74, 0.03).tilt(x=lean).at(0, y0 - wide * 0.37, z0).paint("feltRed")
        for _ in (0,):
            m.box(0.03, 0.03, 0.11).at(0, y0 - 0.01, z0 - wide * 0.95).paint("sparkWhite").use("glow")
    grip(m, "bootLeather", 0.07)
    ring_on(m, 0.1, GOLD, 0.084, 0.04)
    reel(m, "steamGreen", GOLD, 0.11, 0.26, -0.165)


@hat("sixthcap")
def sixth_cap(m, v):
    """A driver's cap from a stop that is not on the board: midnight blue, and a badge that is a small lit window."""
    tint(m.cylinder(0.31, 0.12, 12).at(0, 0.4, -0.02), "clothNavy")
    tint(m.lathe([(0.32, 0), (0.39, 0.07), (0.37, 0.13), (0.0, 0.18)], 12).at(0, 0.5, -0.03), "clothNavy")
    trim(m.cylinder(0.32, 0.045, 12).at(0, 0.42, -0.02), "crownGold")
    m.box(0.42, 0.045, 0.2).at(0, 0.39, 0.3).paint("bootLeatherDark")
    m.box(0.17, 0.15, 0.05).at(0, 0.46, 0.31).paint("crownGoldLight")
    m.box(0.1, 0.09, 0.05).at(0, 0.49, 0.325).paint("windowLit").use("glow")
    for i in range(6):
        a = math.tau * (i + 0.5) / 6
        m.box(0.04, 0.03, 0.04).at(math.sin(a) * 0.22, 0.655, math.cos(a) * 0.22 - 0.03).paint("sparkWhite").use("glow")


@model("glasses-brassgoggles", "character", sits="joint")
def brass_goggles(m, v):
    """Two round lenses in brass on a leather strap, one of them with a smaller one that swings in front."""
    z = FRONT + 0.03
    m.box(0.57, 0.07, 0.55).at(0, 0.26, -0.01).paint("bootLeatherDark")
    for s in (-1, 1):
        trim(m.cylinder(0.125, 0.08, 9).tilt(x=90).at(s * 0.13, 0.29, z - 0.03), "crownGold")
        tint(m.cylinder(0.088, 0.1, 9).tilt(x=90).at(s * 0.13, 0.29, z - 0.03), "glassPale")
        m.box(0.03, 0.03, 0.02).at(s * 0.13 - 0.03, 0.31, z + 0.075).paint("sparkWhite").use("glow")
    m.box(0.07, 0.05, 0.05).at(0, 0.27, z).paint("crownGoldLight")
    m.box(0.05, 0.13, 0.04).at(0.26, 0.34, z + 0.01).tilt(z=-20).paint("crownGoldLight")
    trim(m.cylinder(0.07, 0.03, 8).tilt(x=90).at(0.31, 0.5, z), "crownGold")
    m.cylinder(0.045, 0.045, 8).tilt(x=90).at(0.31, 0.5, z).paint("feltRed")


@back("windupkey")
def wind_up_key(m, v):
    """A brass key as large as a head, between the shoulders. Friends may turn it."""
    m.cylinder(0.15, 0.06, 10).tilt(x=90).at(0, 0.3, -0.25).paint("bootLeatherDark")
    trim(m.cylinder(0.055, 0.34, 8).tilt(x=-90).at(0, 0.3, -0.2), "crownGold")
    for s in (-1, 1):
        tint(m.cylinder(0.2, 0.07, 11).tilt(x=-90).at(s * 0.21, 0.36, -0.52), "crownGoldLight")
        m.cylinder(0.09, 0.09, 8).tilt(x=-90).at(s * 0.21, 0.36, -0.51).paint("iron")
    tint(m.box(0.16, 0.2, 0.07).at(0, 0.22, -0.555), "crownGoldLight")
    m.box(0.07, 0.07, 0.05).at(0, 0.28, -0.61).paint("feltRed")
    straps(m)


@piece("brass-samovar")
def brass_samovar(m, v):
    """A samovar on three feet with a small red teapot on its head, always about to boil."""
    for i in range(3):
        a = math.tau * i / 3 + 0.5
        m.box(0.08, 0.1, 0.08).at(math.sin(a) * 0.16, 0, math.cos(a) * 0.16).paint("crownGoldDark")
    dyed(m.lathe([(0.17, 0.08), (0.12, 0.17), (0.24, 0.32), (0.27, 0.55), (0.22, 0.72), (0.12, 0.78)], 11), "crownGold")
    for y, r in ((0.3, 0.245), (0.56, 0.28), (0.71, 0.235)):
        m.lathe([(r, y), (r, y + 0.035)], 11).paint("crownGoldLight")
    for s in (-1, 1):
        m.box(0.12, 0.05, 0.05).at(s * 0.3, 0.6, 0).paint("boxWoodDark")
        m.box(0.05, 0.17, 0.05).at(s * 0.35, 0.47, 0).paint("boxWoodDark")
    # The tap, and a glass under it.
    m.box(0.05, 0.05, 0.16).at(0, 0.32, 0.29).paint("crownGoldLight")
    m.box(0.13, 0.04, 0.04).at(0, 0.38, 0.33).paint("feltRed")
    m.cylinder(0.06, 0.12, 8).at(0, 0, 0.36).paint("glassPale")
    m.lathe([(0.1, 0.78), (0.15, 0.84), (0.13, 0.96), (0.05, 1.0)], 9).paint("feltRed")
    m.box(0.16, 0.04, 0.05).at(0.17, 0.88, 0).tilt(z=30).paint("feltRed")
    m.ball(0.035).at(0, 1.0, 0).paint("crownGoldLight")
    for x, y, r in ((0.05, 1.12, 0.05), (-0.02, 1.24, 0.065)):
        m.ball(r).at(x, y, 0.02).paint("sparkWhite").use("glow")


@piece("little-patience")
def little_patience(m, v):
    """The great crane of Burnishaw as high as a cat, with one biscuit on its hook."""
    dyed(m.box(0.62, 0.12, 0.62), "rustStone")
    m.box(0.66, 0.04, 0.66).at(0, 0.11, 0).paint("crownGold")
    # Four legs that lean in, and the cabin on them.
    for x in (-1, 1):
        for z in (-1, 1):
            m.box(0.05, 0.62, 0.05).at(x * 0.17, 0.14, z * 0.17).tilt(x=-z * 8, z=x * 8).paint("crownGold")
    m.box(0.34, 0.04, 0.34).at(0, 0.42, 0).paint("crownGoldLight")
    m.box(0.28, 0.2, 0.28).at(0, 0.74, 0).paint("wetCopper")
    for x, z, w, d in ((0, 0.145, 0.16, 0.02), (0.145, 0, 0.02, 0.16)):
        m.box(w, 0.1, d).at(x, 0.79, z).paint("windowLit").use("glow")
    m.pyramid(0.36, 0.14, 0.36).at(0, 0.93, 0).paint("copperGreen")
    # The arm, its counterweight, and the wheel that turns it.
    m.box(0.9, 0.06, 0.07).at(0.16, 0.99, 0.04).tilt(z=14).paint("crownGold")
    m.box(0.16, 0.17, 0.17).at(-0.24, 0.8, 0.04).paint("iron")
    m.cylinder(0.15, 0.05, 10).tilt(x=90).at(0, 0.84, 0.17).paint("crownGoldLight")
    m.cylinder(0.05, 0.07, 6).tilt(x=90).at(0, 0.84, 0.18).paint("iron")
    m.box(0.02, 0.6, 0.02).at(0.56, 0.5, 0.04).paint("rope")
    m.cylinder(0.1, 0.045, 9).at(0.56, 0.44, 0.04).paint("boxWoodLight")
    m.box(0.05, 0.05, 0.03).at(0.56, 0.44, 0.13).paint("bogWood")
