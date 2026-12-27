"""
Two families of rods (task 5.64), by the rule for shapes at the top of rods.py. Three
instruments: a banjo out of a biscuit tin, a soup pot with two spoons, and a long
squeezebox. Three warm ones: a pan of coals, a fork with toast on it, and a stovepipe.
"""

from rods import BUTT, TIP, around, bent, grip, plate, reel, ring_on, rod, round_plate, shaft, stick


@rod("tin-banjo-rod")
def tin_banjo(m, v):
    """A square biscuit tin for a belly, a long neck with frets, and pegs near the tip."""
    shaft(m, 0.05, 0.04, ["bootLeather", "bootLeather", "bootLeatherLight"], pieces=6, sides=4)
    # The tin: its rim, its lid, and the picture that was on the lid.
    plate(m, [(0.36, -0.42), (0.98, -0.42), (1.02, -0.38), (1.02, 0.12), (0.98, 0.16), (0.36, 0.16), (0.32, 0.12), (0.32, -0.38)], "paintRed", 0.2)
    plate(m, [(0.38, -0.37), (0.96, -0.37), (0.96, 0.11), (0.38, 0.11)], "lampPaper", 0.24)
    round_plate(m, 0.7, -0.16, 0.12, "sunGold", 0.26, 8)
    # Strings go over the lid, and past the frets.
    for x in (-0.13, 0.13):
        stick(m, (0.36, 0.0), (1.5, 0.05), "fishSilver", 0.014, 0.014, 3, x, x * 0.2)
    plate(m, [(0.38, -0.12), (0.43, -0.12), (0.43, 0.12), (0.38, 0.12)], "door", 0.28)
    for z in (1.08, 1.2, 1.32, 1.44):
        ring_on(m, z, "brass", 0.06, 0.03, 4)
    # The head, with two pegs up and two down.
    plate(m, [(1.52, -0.08), (1.78, -0.12), (1.78, 0.12), (1.52, 0.08)], "bootLeatherDark", 0.09)
    for z, y in ((1.58, 0.18), (1.7, 0.2), (1.58, -0.18), (1.7, -0.2)):
        m.ball(0.045, 1).at(0, y, z).paint("ivoryLight")
    grip(m, "door", 0.055)


@rod("soup-drum-rod")
def soup_drum(m, v):
    """A big soup pot hung under the pole, with its lid as a cymbal and two wooden spoons."""
    shaft(m, 0.056, 0.042, ["stormPlank", "stormPlankPale"], pieces=6, sides=5)
    # The pot, its rim and its ears.
    plate(m, [(0.44, -0.07), (0.5, -0.5), (1.0, -0.5), (1.06, -0.07)], "wetCopper", 0.4)
    plate(m, [(0.4, -0.04), (0.4, -0.12), (1.1, -0.12), (1.1, -0.04)], "crownGold", 0.44)
    plate(m, [(0.47, -0.28), (0.48, -0.36), (1.02, -0.36), (1.03, -0.28)], "wetCopperDark", 0.42)
    for z, way in ((0.44, -1), (1.06, 1)):
        bent(m, [(z, -0.18), (z + way * 0.1, -0.2), (z + way * 0.1, -0.3), (z, -0.32)], "crownGoldDark", 0.025)
    # The skin over it, and the spoons, crossed above.
    plate(m, [(0.42, -0.04), (1.08, -0.04), (1.08, 0.0), (0.42, 0.0)], "lampPaper", 0.38)
    for a, b in ((0.56, 1.02), (0.94, 0.48)):
        stick(m, (a, 0.38), (b, 0.1), "woodPale", 0.026, 0.026, 4)
        m.ball(0.065, 1).at(0, 0.08, b).paint("woodPale")
    # The lid, up on the pole.
    plate(m, around(1.36, 0.02, 0.2, 10, 0, 180), "crownGoldLight", 0.12)
    m.ball(0.05, 1).at(0, 0.25, 1.36).paint("door")
    grip(m, "stormSlateDark", 0.062)
    reel(m, "crownGold", "paintRed")


@rod("squeezebox-rod")
def squeezebox(m, v):
    """Two ends of dark wood with buttons on them, and between them a long pleated bellows that sags."""
    shaft(m, 0.044, 0.034, ["choirDeep", "choirGold"], pieces=4, sides=5)
    folds = 9
    for i in range(folds):
        a = 0.52 + i * 0.09
        y = -0.06 - 0.2 * (1 - ((i - (folds - 1) / 2) / (folds / 2)) ** 2)
        tall = 0.2 if i % 2 == 0 else 0.15
        plate(m, [(a, y - tall), (a + 0.09, y - tall), (a + 0.09, y + tall), (a, y + tall)], ("paneRose", "blossomLight")[i % 2], 0.3 if i % 2 == 0 else 0.24)
    # The two ends, each with its brass corners and a row of buttons.
    for z in (0.44, 1.41):
        plate(m, [(z - 0.08, -0.34), (z + 0.08, -0.34), (z + 0.08, 0.14), (z - 0.08, 0.14)], "choirDeep", 0.34)
        for y in (-0.32, 0.12):
            plate(m, [(z - 0.09, y - 0.03), (z + 0.09, y - 0.03), (z + 0.09, y + 0.03), (z - 0.09, y + 0.03)], "choirGold", 0.36)
        for k in range(3):
            z0 = z - 0.05 + k * 0.05
            plate(m, [(z0 - 0.018, -0.2), (z0 + 0.018, -0.2), (z0 + 0.018, -0.16), (z0 - 0.018, -0.16)], ("pillowWhite", "paneAmber", "pillowWhite")[k], 0.38)
    # A strap for the hand.
    bent(m, [(0.38, -0.3), (0.3, -0.16), (0.32, 0.02), (0.4, 0.1)], "bootLeatherLight", 0.03)
    grip(m, "choirDeep", 0.06)
    ring_on(m, 1.62, "choirGoldPale", 0.055, 0.06)


@rod("bed-warmer-rod")
def bed_warmer(m, v):
    """A copper pan with a lid full of holes, on a turned handle, and the coals that show through them."""
    shaft(m, 0.052, 0.046, ["bootLeather", "bootLeatherDark", "bootLeather"], z1=1.16, pieces=5, sides=6)
    for z in (0.34, 0.62, 0.9):
        ring_on(m, z, "bootLeatherLight", 0.07, 0.05)
    # The pan, with coals heaped in it, and its lid thrown open on the hinge.
    plate(m, around(1.36, -0.02, 0.32, 9, 180, 360), "wetCopperDark", 0.3)
    plate(m, around(1.36, -0.04, 0.24, 9, 180, 360), "wetCopper", 0.34)
    for z, y, size in ((1.18, 0.03, 0.07), (1.31, 0.07, 0.09), (1.45, 0.05, 0.08), (1.55, 0.02, 0.06)):
        round_plate(m, z, y, size, "emberGold", 0.2, 6).use("flame")
    plate(m, [(1.66, 0.0), (1.74, 0.03), (1.72, 0.3), (1.58, 0.47), (1.5, 0.44), (1.62, 0.26)], "wetCopper", 0.3)
    stick(m, (1.1, 0.0), (TIP, 0.0), "brass", 0.03, 0.02, 5)
    grip(m, "feltRed", 0.06)
    ring_on(m, BUTT, "brass", 0.07, 0.05)
    reel(m, "wetCopperDark", "brass")


@rod("toasting-fork-rod")
def toasting_fork(m, v):
    """A long iron fork with a slice on it, browned on one side and buttered, and a second in waiting."""
    shaft(m, 0.044, 0.036, ["iron", "iron", "eye"], z1=1.3, pieces=5, sides=5)
    # Three prongs.
    plate(m, [(1.26, -0.2), (1.32, -0.2), (1.32, 0.2), (1.26, 0.2)], "iron", 0.06)
    for y in (-0.18, 0.0, 0.18):
        stick(m, (1.3, y), (TIP if y == 0 else 1.8, y), "iron", 0.026, 0.014, 4)
    # The slice, its crust, and a square of butter that has begun to go.
    slice_ = [(1.4, -0.25), (1.72, -0.25), (1.74, 0.12), (1.68, 0.26), (1.56, 0.29), (1.44, 0.26), (1.38, 0.12)]
    plate(m, slice_, "bootLeatherLight", 0.1)
    plate(m, [(z + (1.56 - z) * 0.2, y * 0.82) for z, y in slice_], "lampPaper", 0.13)
    plate(m, [(1.5, -0.04), (1.62, -0.04), (1.62, 0.08), (1.5, 0.08)], "sunGold", 0.17)
    # The other slice hangs from the pole on a string.
    plate(m, [(0.7, -0.42), (0.94, -0.42), (0.95, -0.17), (0.9, -0.09), (0.74, -0.09), (0.69, -0.17)], "bootLeatherLight", 0.08)
    plate(m, [(0.73, -0.39), (0.91, -0.39), (0.91, -0.18), (0.73, -0.18)], "lampPaper", 0.1)
    stick(m, (0.82, -0.1), (0.82, 0.02), "rope", 0.016)
    grip(m, "door", 0.06)
    ring_on(m, 0.2, "brass", 0.066, 0.05)


@rod("stovepipe-rod")
def stovepipe(m, v):
    """A pipe with two elbows and a cowl, a little stove at the hand with its door open, and soot at the end."""
    shaft(m, 0.05, 0.05, ["iron"], z1=0.5, pieces=1, sides=6)
    pipe = [(0.42, 0.0), (0.72, 0.0), (0.84, 0.22), (1.2, 0.22), (1.32, 0.02), (1.66, 0.02)]
    bent(m, pipe, ["iron", "eye", "iron", "eye", "iron"], 0.1, 0.085, 7)
    for z, y in ((0.6, 0.0), (0.96, 0.22), (1.12, 0.22), (1.48, 0.02)):
        ring_on_at(m, z, y)
    # The cowl on the end, like a hat.
    plate(m, [(1.58, -0.19), (1.66, -0.19), (1.8, 0.02), (1.66, 0.23), (1.58, 0.23)], "ashDark", 0.2)
    stick(m, (1.7, 0.0), (TIP, 0.0), "iron", 0.03, 0.016, 5)
    # The stove, under the pole where a reel is, with a fire in it.
    plate(m, [(0.16, -0.06), (0.16, -0.4), (0.5, -0.4), (0.5, -0.06)], "iron", 0.26)
    plate(m, [(0.13, -0.05), (0.13, -0.1), (0.53, -0.1), (0.53, -0.05)], "ashDark", 0.3)
    plate(m, [(0.24, -0.17), (0.24, -0.33), (0.42, -0.33), (0.42, -0.17)], "emberGold", 0.29).use("flame")
    plate(m, [(0.29, -0.23), (0.29, -0.33), (0.37, -0.33), (0.37, -0.23)], "emberWhite", 0.31).use("flame")
    for z in (0.2, 0.46):
        stick(m, (z, -0.4), (z, -0.48), "iron", 0.03)
    grip(m, "feltBlue", 0.06)


def ring_on_at(m, z, y):
    """A collar round the pipe where two lengths meet, wherever the pipe is by then."""
    plate(m, [(z - 0.03, y - 0.125), (z + 0.03, y - 0.125), (z + 0.03, y + 0.125), (z - 0.03, y + 0.125)], "brass", 0.24)
