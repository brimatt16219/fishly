"""
The rods between the late places (task 5.31), by the rule for shapes at the top of
rods.py: a stick with a bud, a needle, a shelf of shiny things, a parcel pole, a rod
with four ribbons, a fork, eight pipes, bare wood, and hardly anything at all.
"""

from rods import BUTT, TIP, around, bent, crescent, grip, plate, reel, ring_on, rod, shaft, star, stick


@rod("same-old-stick-rod")
def same_old_stick(m, v):
    """The driftwood of the first day, darker with hands, with rings on it, a twig in leaf and one blossom."""
    bends = [(-0.26, 0), (0.1, 0.01), (0.5, 0.07), (0.86, -0.02), (1.24, 0.06), (1.6, 0.02), (TIP, 0)]
    bent(m, bends, ["woodPale", "bootLeatherLight"], 0.068, 0.044, 5)
    stick(m, (0.8, 0), (0.94, -0.17), "bootLeatherLight", 0.046, 0.036, 5)
    # Line wound straight onto the wood, as it was, and rings above it that were not there.
    ring_on(m, 0.24, "canvas", 0.09, 0.14)
    for z, paint in ((0.42, "coralOrange"), (0.52, "fenMossSun"), (0.62, "emberDeep"), (0.72, "iceBlue")):
        ring_on(m, z, paint, 0.095, 0.045)
    # The twig that was broken off has come again.
    bent(m, [(1.18, 0.05), (1.34, 0.24), (1.54, 0.33)], "woodPale", 0.046, 0.03, 5)
    for z, y in ((1.3, 0.35), (1.46, 0.2), (1.56, 0.41)):
        plate(m, [(z - 0.1, y), (z, y + 0.07), (z + 0.12, y + 0.02), (z, y - 0.05)], "birchLeaf", 0.05)
    star(m, 1.66, 0.3, 5, 0.12, 0.06, "blossom", 0.1)
    plate(m, around(1.66, 0.3, 0.04, 6), "sunGold", 0.14)


@rod("pinhook-rod")
def pinhook(m, v):
    """A steel knitting needle with a red bead for a butt, a ball of wool for a reel, and a bent pin at the end."""
    shaft(m, 0.04, 0.026, ["iron", "paintWhite", "iron"], pieces=5, sides=6)
    m.ball(0.1, 1).at(0, -0.1, BUTT).paint("paintRed")
    grip(m, "iron", 0.045)
    m.ball(0.15, 1).at(0, -0.3, 0.26).paint("canvasRed")
    ring_on(m, 0.26, "coralPink", 0.075, 0.1)
    bent(m, [(0.32, -0.18), (0.62, -0.13), (0.86, -0.03)], "coralPink", 0.025)
    # Four stitches still on it.
    for z in (0.92, 1.04, 1.16, 1.28):
        crescent(m, z, 0.0, 0.11, "coralPink", 0.09, 0.4, 130, 5, 90)
    # The pin.
    bent(m, [(1.5, 0.02), (1.6, 0.2), (1.72, 0.24), (1.78, 0.14), (1.72, 0.07)], "brass", 0.026)
    m.ball(0.045, 1).at(0, -0.04, 1.5).paint("brass")


@rod("magpie-shelf-rod")
def magpie_shelf(m, v):
    """A black and white pole with a shelf on it, and on the shelf whatever shone."""
    shaft(m, 0.06, 0.042, ["voidBlack", "paintWhite", "voidBlack"], pieces=6, sides=5)
    plate(m, [(0.5, 0.12), (1.36, 0.12), (1.36, 0.17), (0.5, 0.17)], "door", 0.22)
    for z in (0.56, 1.3):
        plate(m, [(z - 0.03, 0.13), (z + 0.03, 0.13), (z + 0.03, 0.0), (z - 0.03, 0.0)], "door", 0.12)
    # A button, a spoon, half a brooch, and a key.
    plate(m, around(0.63, 0.27, 0.1, 8), "paintBlue", 0.08)
    for z in (0.6, 0.66):
        plate(m, around(z, 0.27, 0.02, 4), "paintWhite", 0.1)
    stick(m, (0.84, 0.17), (0.84, 0.33), "fishSilver", 0.025)
    plate(m, around(0.84, 0.39, 0.065, 7, tall=0.09), "fishSilver", 0.06)
    plate(m, around(1.04, 0.17, 0.12, 6, 0, 180), "sunGold", 0.08)
    plate(m, around(1.04, 0.2, 0.05, 6), "paintRed", 0.12)
    crescent(m, 1.25, 0.36, 0.08, "brass", 0.06, 0.45, 170, 7, 270)
    stick(m, (1.25, 0.28), (1.25, 0.17), "brass", 0.022)
    # One tail feather, that says who did it.
    plate(m, [(1.44, 0.04), (1.66, 0.22), (1.74, 0.2), (1.56, 0.0)], "voidBlack", 0.05)
    plate(m, [(1.52, 0.03), (1.62, 0.12), (1.64, 0.08), (1.56, 0.0)], "paintWhite", 0.07)
    grip(m, "clothNavy", 0.06)
    reel(m, "voidBlack", "sunGold")


@rod("errand-pole-rod")
def errand_pole(m, v):
    """A carrier's pole: a parcel in brown paper hangs under it, with a label, and a small bell says that it is here."""
    shaft(m, 0.055, 0.042, ["woodPale", "woodPale", "bootLeatherLight"], pieces=6, sides=6)
    stick(m, (0.98, 0), (0.98, -0.12), "paintRed", 0.022)
    m.box(0.24, 0.24, 0.32).at(0, -0.36, 0.98).paint("crate")
    m.box(0.25, 0.25, 0.045).at(0, -0.365, 0.98).paint("paintRed")
    m.box(0.25, 0.045, 0.33).at(0, -0.26, 0.98).paint("paintRed")
    for side in (-1, 1):
        plate(m, [(0.98, -0.1), (0.98 + side * 0.1, -0.03), (0.98 + side * 0.11, -0.12)], "paintRed", 0.05)
    plate(m, [(1.16, -0.2), (1.3, -0.26), (1.27, -0.36), (1.13, -0.3)], "paintWhite", 0.05)
    # The bell, and a pennant.
    crescent(m, 1.5, 0.12, 0.09, "brass", 0.05, 0.4, 120, 6, 270)
    m.lathe([(0.08, 0), (0.055, 0.05), (0.03, 0.1)], 7).at(0, 0.1, 1.5).paint("brass")
    plate(m, [(1.62, 0.02), (1.62, 0.26), (1.4, 0.33), (1.6, 0.17)], "paintBlue", 0.05)
    grip(m, "bootLeather", 0.062)
    reel(m, "bootLeather", "brass")


@rod("good-company-rod")
def good_company(m, v):
    """Four ribbons, one for each hand that has held it, and a small fire in a basket to sit round."""
    shaft(m, 0.062, 0.044, ["door", "woodPale"], pieces=6, sides=6)
    for i, paint in enumerate(("poolMint", "blossom", "sunGold", "wisp")):
        z = 0.44 + i * 0.13
        ring_on(m, z, paint, 0.082, 0.07)
        bent(m, [(z, -0.05), (z - 0.05, -0.17), (z + 0.02, -0.27)], paint, 0.032)
    # The basket.
    for a, b in (((1.12, 0.05), (1.02, 0.26)), ((1.22, 0.05), (1.22, 0.24)), ((1.32, 0.05), (1.42, 0.26))):
        stick(m, a, b, "iron", 0.026)
    stick(m, (1.0, 0.25), (1.44, 0.25), "iron", 0.032)
    plate(m, [(1.05, 0.22), (1.07, 0.36), (1.15, 0.3), (1.22, 0.5), (1.3, 0.3), (1.37, 0.38), (1.4, 0.22)], "emberMid", 0.12).use("flame")
    plate(m, [(1.13, 0.2), (1.16, 0.28), (1.22, 0.38), (1.28, 0.28), (1.32, 0.2)], "emberGold", 0.17).use("flame")
    ring_on(m, 1.56, "iron", 0.062)
    grip(m, "bootLeather", 0.065)
    reel(m, "iron", "coralOrange")


@rod("two-waters-rod")
def two_waters(m, v):
    """It forks. One arm is for the warm water and one for the cold, and each has a drop on its line."""
    shaft(m, 0.066, 0.056, ["choirPale", "choirShade", "choirPale"], z1=0.92, pieces=4, sides=6)
    ring_on(m, 0.9, "sunGold", 0.09, 0.08)
    bent(m, [(0.9, 0), (1.12, 0.12), (1.44, 0.13), (TIP - 0.009, 0.0)], ["poolTurquoise", "poolMint", "poolTurquoise"], 0.05, 0.032, 5)
    bent(m, [(0.9, 0), (1.1, -0.12), (1.36, -0.2), (1.62, -0.18)], ["coralOrange", "coralYellow", "coralOrange"], 0.05, 0.032, 5)
    for z, y, paint in ((1.44, 0.24, "poolTurquoise"), (1.62, -0.32, "coralOrange")):
        plate(m, [(z, y + 0.13), (z + 0.075, y), (z + 0.04, y - 0.07), (z - 0.04, y - 0.07), (z - 0.075, y)], paint, 0.1).use("flame")
    # Two small wheels, one to a line.
    grip(m, "clothTeal", 0.062)
    reel(m, "poolDeep", "poolMint", 0.09, 0.2)
    reel(m, "coralOrange", "coralYellow", 0.09, 0.44)


@rod("whole-chord-rod")
def whole_chord(m, v):
    """Eight pipes that hang under the rod from the longest to the shortest, as a shepherd has them, with a dark mouth in each."""
    shaft(m, 0.07, 0.048, ["choirDeep", "choirDeep", "choirShade"], pieces=6, sides=6)
    for i, long in enumerate((0.47, 0.43, 0.38, 0.34, 0.29, 0.25, 0.2, 0.16)):
        z = 0.5 + i * 0.125
        plate(m, [(z - 0.047, 0.09), (z - 0.047, -long), (z + 0.047, -long), (z + 0.047, 0.09)], ("choirGold", "choirGoldPale")[i % 2], 0.1)
        plate(m, [(z - 0.028, -0.07), (z, -0.13), (z + 0.028, -0.07)], "choirDeep", 0.12)
    plate(m, [(0.42, 0.02), (1.46, 0.02), (1.46, 0.06), (0.42, 0.06)], "paneViolet", 0.13)
    stick(m, (0.42, -0.01), (1.46, -0.01), "choirGold", 0.085, 0.085, 5)
    ring_on(m, 1.6, "paneViolet", 0.07, 0.07)
    m.ball(0.06, 1).at(0, -0.06, BUTT - 0.02).paint("paneViolet")
    grip(m, "choirDeep", 0.068)
    reel(m, "choirGold", "paneViolet")


@rod("any-old-rod")
def any_old(m, v):
    """Pale peeled wood with a hoop in the middle of it, and nothing in the hoop yet."""
    shaft(m, 0.064, 0.044, ["birchBark", "ivoryLight", "birchBark"], pieces=6, sides=5)
    crescent(m, 1.0, 0.22, 0.24, "ivoryLight", 0.1, 0.24, 176, 11, 270)
    crescent(m, 1.0, 0.22, 0.27, "birchBark", 0.06, 0.12, 176, 10, 270)
    # A gleam that hangs there: it might be anything.
    star(m, 1.0, 0.22, 4, 0.13, 0.05, "moonWhite", 0.07).use("flame")
    for z in (0.56, 1.42):
        ring_on(m, z, "ivoryShade", 0.075, 0.05)
    # Two shavings that still hang on.
    bent(m, [(1.42, 0.04), (1.54, 0.16), (1.66, 0.12), (1.62, 0.05)], "ivoryLight", 0.026)
    bent(m, [(0.56, -0.05), (0.66, -0.18), (0.78, -0.15), (0.75, -0.08)], "ivoryLight", 0.026)
    grip(m, "ivoryShade", 0.064)
    reel(m, "birchBark", "ivoryLight")


@rod("bare-hook-rod")
def bare_hook(m, v):
    """A gold ring to put a finger through, a line held straight, and the hook."""
    crescent(m, 0.0, 0.0, 0.13, "sunGold", 0.09, 0.3, 178, 12, 0)
    shaft(m, 0.022, 0.018, ["moonWhite", "sparkWhite"], z0=0.1, pieces=6, sides=4)
    # A knot now and then, each to the depth of a lesson.
    for z in (0.5, 0.9, 1.3):
        ring_on(m, z, "sunGold", 0.042, 0.045)
    # The hook itself, bare and bright.
    bent(m, [(1.32, 0.0), (1.32, -0.24), (1.4, -0.39), (1.54, -0.43), (1.68, -0.35), (1.72, -0.18)], "fishSilver", 0.05, 0.036, 5)
    plate(m, [(1.58, -0.24), (1.73, -0.06), (1.78, -0.2)], "fishSilver", 0.05)
    star(m, 1.74, 0.02, 4, 0.1, 0.035, "sparkWhite", 0.05).use("flame")
