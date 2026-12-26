"""
What lies in the lower two layers under the Half-Pint (tasks 5.71.3 and 5.71.4), seen from
above through one round window: the Lamps, with five sunk light-buoys, a green lake on the
bed of the sea, a great jelly and the rose of a drowned city; and the Road, with its
milestones, its lamp posts and the stop at nought. What stands where is data, in
packages/content/src/halfPintLower.ts. The page spreads what grows, and makes the bed.
"""

import math

from kit import model
from kit_growth import limb

GROUP = "half-pint"


def deep(name, variants=1, sits="free"):
    return model(name, GROUP, variants=variants, sits=sits)


def ring_of(count, radius, turn=0.0):
    return [(radius * math.cos(turn + k / count * math.tau), radius * math.sin(turn + k / count * math.tau)) for k in range(count)]


# --- The Lamps -------------------------------------------------------------------------------


@deep("deep-lightbuoy", 3)
def lightbuoy(m, v):
    """A light-buoy on its side on the bed: out, burning, or burning violet."""
    m.lathe([(0.7, 0), (1.5, 0.4), (1.6, 1.2), (0.9, 1.9)], 11).tilt(z=10).paint("paintRed" if v else "canvasRed")
    m.lathe([(1.63, 0.6), (1.63, 0.95)], 11).tilt(z=10).paint("paintWhite" if v else "ivoryShade")
    for k in range(4):
        a = k * math.pi / 2 + 0.4
        m.box(0.1, 1.7, 0.1).tilt(z=10).at(-0.32 + math.cos(a) * 0.5, 1.7, math.sin(a) * 0.5).paint("iron")
    m.cylinder(0.75, 0.12, 9).tilt(z=10).at(-0.6, 3.3, 0).paint("iron")
    m.lathe([(0.34, 0), (0.5, 0.24), (0.5, 0.66), (0.24, 0.9)], 9).tilt(z=10).at(-0.63, 3.4, 0).paint(("inkDark", "lantern", "paneViolet")[v]).use("lamp" if v else "solid")
    m.cylinder(0.4, 0.14, 9, top=0.12).tilt(z=10).at(-0.8, 4.26, 0).paint("iron")
    m.lathe([(0.08, 0), (0.2, 0.05), (0.13, 0.24)], 7).at(1.2, 1.4, 0.7).paint("coralPink")
    if v:
        m.light(-0.7, 3.8, 0)


@deep("deep-pilot")
def pilot(m, v):
    """The last flame, in a brass bowl on a post, and a box of matches that is long empty."""
    for x, z, r in ((0, 0, 0.7), (0.7, 0.3, 0.45), (-0.6, 0.4, 0.4), (0.1, -0.7, 0.5)):
        m.rock(r, 0.2).at(x, 0, z).paint("stormSlateLight")
    m.cylinder(0.2, 1.0, 8).paint("bronzeDark")
    m.lathe([(0.3, 0.9), (0.8, 1.1), (1.0, 1.42), (0.9, 1.42)], 10).paint("brass")
    m.pyramid(1.1, 1.8, 1.1).at(0, 1.42, 0).paint("lampYellow").use("flame")
    m.pyramid(0.6, 1.0, 0.6).turn(30).at(0.24, 1.42, 0.3).paint("lantern").use("flame")
    m.box(0.5, 0.18, 0.34).turn(24).at(1.6, 0.05, 0.7).paint("canvasBlue")
    m.light(0, 1.9, 0)


@deep("deep-lake")
def lake(m, v):
    """A lake on the bed of the sea: heavier water than the sea is, green, with a shore of pale sand and a ledge behind it."""
    rim = [(8.8, 0.6), (7.4, 4.6), (3.4, 6.6), (-1.8, 6.4), (-6.6, 5.0), (-8.9, 1.0), (-7.8, -3.6), (-3.8, -6.0), (1.6, -6.2), (6.6, -4.4)]
    m.land([(x * 1.17, z * 1.17) for x, z in rim], 0.1, -0.4).paint("ivoryCool")
    m.land([(x * 1.05, z * 1.05) for x, z in rim], 0.16, -0.4).paint("ivoryLight")
    m.land([(x * 0.92, z * 0.92) for x, z in rim], 0.2, -0.4).paint("spongeGlass").use("lamp")
    m.land([(x * 0.86, z * 0.86) for x, z in rim], 0.24, -0.4).paint("glimLight").use("lamp")
    m.land([(x * 0.66 - 0.4, z * 0.62) for x, z in rim], 0.28, -0.4).paint("crevasseGreen").use("lamp")
    m.land([(x * 0.38 - 0.9, z * 0.34 + 0.3) for x, z in rim], 0.32, -0.4).paint("crevasseDeep")
    # Little waves that come in, all the same way.
    for x, z, w in ((3.6, 2.4, 1.6), (4.6, -0.6, 1.2), (1.2, 3.8, 1.4), (-3.4, 3.2, 1.8), (-5.0, -1.4, 1.2), (0.6, -3.8, 1.6)):
        m.box(w, 0.05, 0.16).turn(12).at(x, 0.32, z).paint("glassWhite").use("lamp")
    # The ledge that has kept its air, over the end one climbs out at.
    for x, z, r in ((9.6, -5.2, 1.8), (11.0, -2.4, 1.5), (7.2, -7.2, 1.4), (-9.6, -4.4, 1.2), (-10.6, 2.0, 1.0)):
        m.rock(r, 0.2).at(x, 0, z).paint("inkStone")
    for x, z in ((9.4, 3.4), (-8.0, 6.2), (-1.0, 8.2)):
        for k in range(3):
            m.box(0.08, 0.9 + k * 0.2, 0.08).tilt(z=(k - 1) * 12).at(x + k * 0.24, 0, z).paint("glimLight").use("lamp")
    m.light(0, 1.0, 0)
    m.light(5, 1.0, 2)
    m.light(-5, 1.0, 1)


@deep("deep-rose")
def rose(m, v):
    """A round window as large as a house, in the wall of a city, lit from within. It leans back, and looks along +z."""
    m.box(13, 1.6, 2.2).at(0, 0, -1.4).paint("choirDeep")
    with m.group() as face:
        m.box(13, 9.4, 1.2).at(0, 0, -0.8).paint("choirShade")
        m.cylinder(4.3, 0.3, 14).tilt(x=90).at(0, 4.7, -0.26).paint("choirPale")
        m.cylinder(3.8, 0.34, 14).tilt(x=90).at(0, 4.7, -0.22).paint("paneRose").use("lamp")
        for k in range(8):
            a = k / 8 * math.tau + 0.39
            m.cylinder(0.86, 0.12, 6).tilt(x=90).at(math.cos(a) * 2.6, 4.7 + math.sin(a) * 2.6, 0.12).paint(("paneAmber", "paneBlue", "paneTeal", "paneViolet")[k % 4]).use("lamp")
            m.box(0.16, 3.7, 0.2).tilt(z=k * 45).at(-math.sin(k * math.pi / 4) * 0.1, 4.7, 0.2).paint("choirPale")
        m.cylinder(1.1, 0.14, 10).tilt(x=90).at(0, 4.7, 0.2).paint("choirGoldPale").use("lamp")
        # Somebody in there, going by with a lamp.
        m.box(0.36, 0.8, 0.06).at(-0.2, 4.0, 0.36).paint("choirDeep")
        m.box(0.26, 0.26, 0.06).at(-0.2, 4.8, 0.36).paint("choirDeep")
        for s in (-1, 1):
            m.box(1.0, 10.4, 1.5).at(s * 6.4, 0, -0.6).paint("choirPale")
            m.box(1.3, 0.5, 1.7).at(s * 6.4, 9.2, -0.6).paint("choirGold")
    face.tilt(x=-26).at(0, 0.2, 0)
    for x, z, r in ((-5.4, 1.6, 0.9), (5.0, 1.8, 1.1), (0.6, 1.4, 0.6)):
        m.rock(r, 0.2).at(x, 0, z).paint("inkLight")
    m.light(0, 3.6, 0.6)


@deep("deep-barrier")
def barrier(m, v):
    """A barrier, red and white, down across the beginning of a paved road, with a lamp on it, and nobody by it."""
    m.box(5, 0.1, 5).at(0, 0, -2.6).paint("stormSlate")
    m.box(0.26, 0.04, 5).at(0, 0.1, -2.6).paint("lanternUnlit")
    for s in (-1, 1):
        m.box(0.7, 1.5, 0.7).at(s * 3.1, 0, 0).paint("stormSlateLight")
        m.box(0.9, 0.16, 0.9).at(s * 3.1, 1.5, 0).paint("stormSlateTop")
    for k in range(9):
        m.box(0.68, 0.34, 0.26).at(-2.72 + k * 0.68, 1.15, 0.36).paint("paintRed" if k % 2 == 0 else "paintWhite")
    m.cylinder(0.24, 0.2, 9).tilt(x=90).at(0, 1.32, 0.66).paint("coralRed").use("lamp")
    m.box(0.12, 1.4, 0.12).at(3.1, 1.6, 0).paint("iron")
    m.box(1.2, 0.5, 0.08).at(2.9, 2.6, 0.1).paint("paintWhite")
    m.box(0.8, 0.09, 0.03).at(2.9, 2.88, 0.15).paint("inkDark")
    m.box(0.5, 0.09, 0.03).at(2.9, 2.7, 0.15).paint("inkDark")
    # A bracket for a bell, and no bell on it.
    m.box(0.5, 0.08, 0.08).at(-2.9, 2.2, 0).paint("brass")
    m.box(0.08, 0.8, 0.08).at(-3.1, 1.6, 0).paint("brass")
    m.light(0, 1.4, 0.8)


@deep("deep-vent", 2)
def vent(m, v):
    """A chimney of the sea bed that smokes violet."""
    for x, z, r, h in (((0, 0, 0.8, 2.2), (0.9, 0.5, 0.5, 1.3)) if v == 0 else ((0, 0, 0.6, 1.6), (-0.8, 0.3, 0.6, 2.4), (0.3, -0.8, 0.4, 1.0))):
        m.lathe([(r, 0), (r * 0.7, h * 0.4), (r * 0.6, h * 0.8), (r * 0.5, h)], 8).at(x, 0, z).paint("nightIceDark")
        m.lathe([(r * 0.56, h), (r * 0.4, h + 0.06)], 8).at(x, 0, z).paint("paneViolet").use("lamp")
        m.ball(r * 0.3, 1).at(x + 0.1, h + 0.3, z).paint("coralLavender").use("lamp")
    m.light(0, 1.6 if v == 0 else 1.2, 0)


@deep("deep-glowstalk", 2)
def glowstalk(m, v):
    """What grows where no light comes: thin, dark, with a bead at the end that has made its own."""
    for k in range(4 if v == 0 else 3):
        a = k * 1.9 + v
        h = 0.9 + (k * 5 % 4) * 0.3
        x, z = math.cos(a) * 0.3, math.sin(a) * 0.3
        limb(m, [(x * 0.3, 0, z * 0.3, 0.06), (x, h * 0.6, z, 0.05), (x * 1.9, h, z * 1.9, 0.03)], "nightIceLight", 4)
        m.ball(0.1, 1).at(x * 1.9, h - 0.04, z * 1.9).paint("glimLight" if v else "paneViolet").use("lamp")


@deep("deep-tube", 2)
def tube(m, v):
    """Worms that live in pipes of their own making, and put their heads out when nobody is looking."""
    for k in range(5 if v == 0 else 3):
        a = k * 2.4
        r = 0.16 + k * 0.1
        h = 0.5 + (k * 3 % 5) * 0.16
        m.cylinder(0.1, h, 6).at(math.cos(a) * r, 0, math.sin(a) * r).paint("ivoryShade")
        m.cone(0.14, 0.2, 5).at(math.cos(a) * r, h, math.sin(a) * r).paint("coralRed")


@deep("deep-jelly")
def jelly(m, v):
    """What of the great jelly is not clear as glass, ten metres across before the page makes her larger: ribs, lamps along her hem, four rings in the middle. Nose at +z."""
    for k in range(10):
        a = k / 10 * math.tau
        c, s = math.cos(a), math.sin(a)
        limb(m, [(c * 1.6, 3.5, s * 1.6, 0.07), (c * 3.6, 2.9, s * 3.6, 0.06), (c * 4.9, 1.5, s * 4.9, 0.04)], "coralLavender", 4)
        m.ball(0.17, 1).at(c * 4.92, 1.3, s * 4.92).paint("lantern" if k % 3 == 0 else "blossomLight").use("lamp")
    for k in range(4):
        a = k / 4 * math.tau + math.pi / 4
        x, z = math.cos(a) * 1.2, math.sin(a) * 1.2
        for j in range(4):
            b = a + (j - 1.5) * 1.05
            m.box(0.3, 0.2, 0.62).turn(-math.degrees(b)).at(x + math.cos(b) * 0.62, 3.0, z + math.sin(b) * 0.62).paint("paneRose").use("lamp")


@deep("deep-jelly-veil", 3)
def jelly_veil(m, v):
    """The bell of the jelly, in three skins one inside the other. The page makes them clear."""
    r, high = ((5.0, 3.6), (3.7, 3.7), (2.2, 3.8))[v]
    m.lathe([(r, high - 2.4 + v * 0.8), (r * 0.94, high - 1.4 + v * 0.5), (r * 0.7, high - 0.5 + v * 0.16), (r * 0.3, high)], 20).paint(("coralLavender", "blossom", "blossomLight")[v])


@deep("deep-jelly-arms")
def jelly_arms(m, v):
    """What hangs down out of her: eight frills, and they go after her."""
    for k in range(8):
        a = k / 8 * math.tau + 0.2
        r = 1.2 if k % 2 else 2.6
        x, z = math.cos(a) * r, math.sin(a) * r
        rows = []
        for j in range(6):
            t = j / 5
            w = 0.3 * (1 - t * 0.8)
            y = 2.2 - t * 1.4
            bend = math.sin(j * 1.5 + k) * 0.22
            rows.append([(x + bend - w, y, z - t * 4.4), (x + bend + w, y, z - t * 4.4), (x + bend, y + 0.1, z - t * 4.4)])
        m.loft(rows).paint("blossomLight" if k % 2 else "coralLavender")


# --- The Road --------------------------------------------------------------------------------


@deep("deep-paving")
def paving(m, v):
    """A piece of road along z: slabs, kerbs, and one amber line that has not worn off."""
    for i in range(3):
        for j in range(2):
            m.box(1.42, 0.09, 1.14).at(-1.48 + i * 1.48, 0, -0.6 + j * 1.2).paint(("stormSlateLight", "stormSlate", "stormSlateTop")[(i + j * 2) % 3])
    for s in (-1, 1):
        m.box(0.3, 0.22, 2.3).at(s * 2.4, 0, 0).paint("snowShade")
    m.box(0.22, 0.04, 1.5).at(0, 0.09, 0).paint("lantern").use("lamp")


@deep("deep-roadlamp")
def roadlamp(m, v):
    """A lamp post, and it burns. Somebody pays for that."""
    m.lathe([(0.42, 0), (0.3, 0.3), (0.12, 0.5)], 8).paint("iron")
    m.cylinder(0.11, 3.5, 7).paint("iron")
    m.box(1.4, 0.1, 0.1).at(0.55, 3.4, 0).paint("iron")
    m.cylinder(0.46, 0.2, 9, top=0.16).at(1.1, 3.3, 0).paint("iron")
    m.lathe([(0.12, 2.94), (0.3, 3.1), (0.34, 3.3)], 9).at(1.1, 0, 0).paint("sunGold").use("lamp")
    m.light(1.1, 3.1, 0)


SEGMENTS = {1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg"}
BARS = {"a": (0, 0.8, 1), "g": (0, 0.4, 1), "d": (0, 0, 1), "f": (-0.2, 0.42, 0), "b": (0.2, 0.42, 0), "e": (-0.2, 0.02, 0), "c": (0.2, 0.02, 0)}


@deep("deep-milestone", 9)
def milestone(m, v):
    """A milestone with its number on all four sides: version 0 is one, version 8 is nine."""
    m.box(1.5, 0.3, 1.5).paint("stormSlate")
    m.box(1.14, 1.7, 1.14).at(0, 0.3, 0).paint("ivoryLight")
    m.pyramid(1.3, 0.5, 1.3).at(0, 2.0, 0).paint("paintWhite")
    for side in range(4):
        with m.group() as face:
            for name in SEGMENTS[v + 1]:
                x, y, flat = BARS[name]
                m.box(0.5 if flat else 0.13, 0.13 if flat else 0.42, 0.06).at(x, 0.72 + y, 0.58).paint("inkDark")
        face.turn(side * 90)


@deep("deep-stop")
def stop(m, v):
    """The stop at nought: a glass roof on four posts with air in it, a bench, one lamp, and a sign with a round nought on it."""
    m.box(7.4, 0.24, 4.8).at(0, 0, 0).paint("stormSlateTop")
    m.box(7.4, 0.06, 0.24).at(0, 0.24, -2.2).paint("lantern").use("lamp")
    for x in (-3.2, 3.2):
        for z in (-1.9, 1.9):
            m.box(0.18, 2.8, 0.18).at(x, 0.2, z).paint("verdigris")
    m.box(7.0, 0.14, 0.3).at(0, 2.9, -2.0).paint("verdigris")
    m.box(7.0, 0.14, 0.3).at(0, 2.9, 2.0).paint("verdigris")
    for k in range(6):
        m.box(0.12, 0.12, 4.2).at(-3.3 + k * 1.32, 2.94, 0).paint("verdigris")
    # A bench, and a hat over the back of it.
    m.box(3.0, 0.14, 0.8).at(-0.6, 0.7, 0.9).paint("woodPale")
    m.box(3.0, 0.6, 0.12).at(-0.6, 0.9, 1.3).paint("woodPale")
    for x in (-1.8, 0.6):
        m.box(0.12, 0.5, 0.7).at(x, 0.22, 0.9).paint("iron")
    m.cylinder(0.3, 0.22, 9).at(-0.9, 0.84, 0.9).paint("clothNavy")
    m.cylinder(0.42, 0.05, 9).at(-0.9, 0.84, 0.9).paint("clothNavy")
    m.lathe([(0.16, 2.2), (0.34, 2.4), (0.2, 2.7)], 9).at(1.8, 0, 0).paint("sunGold").use("lamp")
    m.box(0.14, 3.6, 0.14).at(4.4, 0, -1.8).paint("iron")
    m.cylinder(0.7, 0.12, 12).tilt(x=90).at(4.4, 3.7, -1.86).paint("paintWhite")
    m.cylinder(0.42, 0.16, 12).tilt(x=90).at(4.4, 3.7, -1.86).paint("canvasRed")
    m.light(1.8, 2.4, 0)
    m.light(-2, 1.4, 0)


@deep("deep-sign")
def sign(m, v):
    """A signpost with one arm. It points along the road, and has nothing on it but a distance."""
    m.box(0.16, 2.5, 0.16).paint("woodPale")
    m.box(2.0, 0.5, 0.1).at(0.9, 1.9, 0.08).paint("paintWhite")
    m.loft([[(1.9, 1.76, 0.03), (1.9, 2.54, 0.03), (1.9, 2.54, 0.13), (1.9, 1.76, 0.13)], [(2.4, 2.15, 0.03), (2.4, 2.15, 0.03), (2.4, 2.15, 0.13), (2.4, 2.15, 0.13)]]).paint("paintWhite")
    for x, w in ((0.4, 0.4), (1.1, 0.7)):
        m.box(w, 0.12, 0.03).at(x, 2.08, 0.14).paint("inkDark")
    m.rock(0.5, 0.2).at(-0.3, 0, 0.2).paint("stormSlate")


@deep("deep-bollard")
def bollard(m, v):
    m.cylinder(0.3, 1.0, 8, top=0.24).paint("paintWhite")
    m.cylinder(0.31, 0.24, 8).at(0, 0.62, 0).paint("canvasRed")
    m.ball(0.22, 1).at(0, 0.9, 0).paint("sunGold").use("lamp")


@deep("deep-verge", 2)
def verge(m, v):
    """What grows by a road: a tuft of grey sea grass, or a dandelion clock that nothing has ever blown on."""
    if v == 0:
        for k in range(6):
            m.pyramid(0.14, 0.6 + (k % 3) * 0.2, 0.06).tilt(x=(k * 31) % 40 - 20, z=(k * 47) % 40 - 20).at(math.cos(k) * 0.2, 0, math.sin(k) * 0.2).paint("weedGrey" if k % 2 else "shoreBlueDark").use("leaves")
        return
    for x, z, h in ((0, 0, 0.9), (0.4, 0.2, 0.6)):
        m.box(0.05, h, 0.05).at(x, 0, z).paint("weedGrey").use("leaves")
        m.ball(0.2, 1).at(x, h - 0.1, z).paint("moonWhite").use("leaves")


# --- What is found -----------------------------------------------------------------------------


@deep("deep-find-crate")
def find_crate(m, v):
    m.box(1.2, 0.8, 0.9).turn(14).paint("crate")
    for y in (0.08, 0.6):
        m.box(1.26, 0.12, 0.96).turn(14).at(0, y, 0).paint("crateDark")
    m.box(1.26, 0.1, 0.96).turn(14).at(0, 0.8, 0).paint("woodPale")
    m.lathe([(0.1, 0), (0.24, 0.2), (0.14, 0.44)], 8).at(0.1, 0.9, 0.1).paint("lampPaper").use("lamp")


@deep("deep-find-trunk")
def find_trunk(m, v):
    m.box(1.6, 0.8, 0.9).turn(-16).paint("coatWool")
    m.box(1.66, 0.16, 0.96).turn(-16).at(0, 0.72, 0).paint("coatWoolLight")
    for x in (-0.5, 0.5):
        m.box(0.14, 0.92, 0.98).turn(-16).at(x * 0.96, 0, x * 0.28).paint("bronzeDark")
    m.box(0.5, 0.04, 0.34).turn(10).at(0.1, 0.9, 0.05).paint("paintWhite")


@deep("deep-find-bell")
def find_bell(m, v):
    for s in (-1, 1):
        m.box(0.1, 1.2, 0.1).at(s * 0.5, 0, 0).paint("woodPale")
    m.box(1.2, 0.12, 0.14).at(0, 1.2, 0).paint("woodPale")
    m.lathe([(0.4, 0.36), (0.34, 0.5), (0.22, 0.9), (0.08, 1.1)], 11).paint("bellGold")
    m.ball(0.09, 1).at(0, 0.26, 0).paint("bellBronzeDark")


@deep("deep-find-nose")
def find_nose(m, v):
    m.box(1.1, 0.3, 0.9).paint("woodPale")
    m.lathe([(0.7, 0.3), (0.74, 0.46), (0.7, 0.6)], 13).paint("brass")
    m.lathe([(0.64, 0.56), (0.58, 0.9), (0.34, 1.16), (0.06, 1.26)], 13).paint("spongeGlass").use("lamp")
    m.box(0.3, 0.22, 0.03).at(0, 0.04, 0.47).paint("paintWhite")


@model("pint-part-bell", GROUP, sits="free")
def part_bell(m, v):
    """The bell, on a bracket behind her hatch."""
    m.box(0.08, 0.6, 0.08).at(0, 0.6, -1.0).paint("iron")
    m.box(0.08, 0.08, 0.4).at(0, 1.2, -1.14).paint("iron")
    m.lathe([(0.24, 0.72), (0.2, 0.82), (0.13, 1.06), (0.05, 1.18)], 10).at(0, 0, -1.3).paint("bellGold")
    m.ball(0.06, 1).at(0, 0.64, -1.3).paint("bellBronzeDark")


@model("pint-part-nose", GROUP, sits="free")
def part_nose(m, v):
    """The nose of glass, as large as she is wide, with a brass rim."""
    ring = lambda z, r: [(r * math.cos(k / 12 * math.tau), r * 0.8 * math.sin(k / 12 * math.tau), z) for k in range(12)]
    m.loft([ring(1.16, 0.96), ring(1.3, 0.98)]).paint("brass")
    m.loft([ring(1.3, 0.88), ring(1.7, 0.78), ring(2.0, 0.5), ring(2.14, 0.12)]).paint("spongeGlass").use("window")
